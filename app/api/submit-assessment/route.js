import { NextResponse } from 'next/server'
import { getSupabaseAdmin } from '../../../lib/supabase'

const EXPECTED_ANSWER_COUNT = 60

export async function POST(request) {
  try {
    const body = await request.json()
    
    console.log('Submit request received:', { name: body.name, email: body.email, college: body.college, answersLength: body.answers?.length })
    console.log('Env check:', { 
      supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL ? 'set' : 'missing',
      anonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ? 'set' : 'missing',
      serviceKey: process.env.SUPABASE_SERVICE_ROLE_KEY ? 'set' : 'missing'
    })
    
    const name = body.name?.trim()
    const email = body.email?.trim()?.toLowerCase()
    const college = body.college?.trim()
    const answers = body.answers

    // ── 1. Input validation ──────────────────────────────────────────
    if (!name || !email || !college) {
      return NextResponse.json(
        { error: 'Missing required fields: name, email, college' },
        { status: 400 }
      )
    }

    if (!answers || !Array.isArray(answers)) {
      return NextResponse.json(
        { error: 'Answers must be an array' },
        { status: 400 }
      )
    }

    // Critical: ensure all 60 answers are present so Gemini gets
    // correctly aligned question→answer mapping
    if (answers.length !== EXPECTED_ANSWER_COUNT) {
      return NextResponse.json(
        {
          error: `Expected ${EXPECTED_ANSWER_COUNT} answers, received ${answers.length}. Assessment incomplete.`,
        },
        { status: 400 }
      )
    }

    // Ensure no null/undefined slots in the array
    const hasEmptyAnswers = answers.some(
      (a) => a === null || a === undefined || a === ''
    )
    if (hasEmptyAnswers) {
      return NextResponse.json(
        { error: 'All 60 questions must be answered before submitting.' },
        { status: 400 }
      )
    }

    const supabase = getSupabaseAdmin()

    // ── 2. Upsert user (atomic, avoids 23505 duplicate email race) ───
    const { data: user, error: userError } = await supabase
      .from('users')
      .upsert({ name, email, college }, { onConflict: 'email' })
      .select('id')
      .single()

    if (userError || !user?.id) {
      console.error('Failed to create user:', userError)
      return NextResponse.json(
        { error: 'Failed to create user', details: userError?.message || 'Unknown error' },
        { status: 500 }
      )
    }

    const userId = user.id

    // ── 3. Duplicate assessment guard ────────────────────────────────
    // If the student already has a completed + paid assessment,
    // return the existing one instead of creating a duplicate
    const { data: existingAssessment } = await supabase
      .from('assessments')
      .select('id, ai_analysis_result')
      .eq('user_id', userId)
      .eq('payment_status', true)
      .order('created_at', { ascending: false })
      .limit(1)
      .single()

    if (existingAssessment) {
      // Student is re-submitting — update their answers but keep the same row
      const { error: updateError } = await supabase
        .from('assessments')
        .update({
          raw_answers: answers,
          ai_analysis_result: null, // Clear old AI result so it regenerates
          updated_at: new Date().toISOString(),
        })
        .eq('id', existingAssessment.id)

      if (updateError) {
        console.error('Failed to update existing assessment:', updateError)
        return NextResponse.json(
          { error: 'Failed to update assessment', details: updateError.message },
          { status: 500 }
        )
      }

      return NextResponse.json({ assessmentId: existingAssessment.id })
    }

    // ── 4. Create new assessment ─────────────────────────────────────
    const { data: assessment, error: assessmentError } = await supabase
      .from('assessments')
      .insert([
        {
          user_id: userId,
          raw_answers: answers,
          payment_status: true, // Free access model
        },
      ])
      .select('id')
      .single()

    if (assessmentError) {
      return NextResponse.json(
        { error: 'Failed to save assessment', details: assessmentError.message },
        { status: 500 }
      )
    }

    return NextResponse.json({ assessmentId: assessment.id })

  } catch (error) {
    console.error('Submit Assessment Error:', error)
    return NextResponse.json(
      { error: 'Server error', details: error.message },
      { status: 500 }
    )
  }
}
