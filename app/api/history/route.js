import { NextResponse } from 'next/server'
import { getSupabaseAdmin } from '../../../lib/supabase'

export const dynamic = 'force-dynamic'

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url)
    const email = searchParams.get('email')?.trim()?.toLowerCase()

    if (!email || !email.includes('@')) {
      return NextResponse.json(
        { error: 'Please enter a valid email address.' },
        { status: 400 }
      )
    }

    const supabase = getSupabaseAdmin()

    const { data: user, error: userError } = await supabase
      .from('users')
      .select('id, name, college, email, created_at')
      .eq('email', email)
      .maybeSingle()

    if (userError) {
      return NextResponse.json(
        { error: 'Failed to look up profile', details: userError.message },
        { status: 500 }
      )
    }

    if (!user) {
      return NextResponse.json({ ok: true, user: null, assessments: [] })
    }

    const { data: assessments, error: assessError } = await supabase
      .from('assessments')
      .select('id, created_at, updated_at, payment_status, ai_analysis_result')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })

    if (assessError) {
      return NextResponse.json(
        { error: 'Failed to fetch assessments', details: assessError.message },
        { status: 500 }
      )
    }

    const summaries = (assessments || []).map((row) => {
      const ai = row.ai_analysis_result || {}
      return {
        id: row.id,
        created_at: row.created_at,
        updated_at: row.updated_at,
        payment_status: row.payment_status,
        has_analysis: Boolean(ai?.user_archetype && ai?.executive_summary),
        archetype: ai?.user_archetype || 'Pending Synthesis',
        top_career: ai?.top_career_matches?.[0]?.career_title || null,
      }
    })

    return NextResponse.json({
      ok: true,
      user: {
        name: user.name,
        college: user.college,
        email: user.email,
      },
      assessments: summaries,
    })
  } catch (error) {
    console.error('History lookup error:', error)
    return NextResponse.json(
      { error: error?.message || 'Unexpected error during lookup' },
      { status: 500 }
    )
  }
}
