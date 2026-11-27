import { NextResponse } from 'next/server'

import { getSupabaseAdmin } from '../../../lib/supabase'
import { assessmentQuestions } from '../../../lib/psychometric-assessment'

const jsonResponse = (payload, status = 200) => {
  const response = NextResponse.json(payload, { status })
  response.headers.set('Access-Control-Allow-Origin', process.env.CORS_ORIGINS || 'http://localhost:3000')
  response.headers.set('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
  response.headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization')
  return response
}

const withSchemaHint = (error, fallbackMessage = 'Unexpected Supabase error') => {
  const message = error?.message || fallbackMessage
  const schemaMissing =
    message.includes('Could not find the table') ||
    message.includes('relation') ||
    message.includes('column') ||
    error?.code === '42P01'

  return {
    error: schemaMissing
      ? 'Supabase schema is missing. Please run supabase_schema.sql in the Supabase SQL Editor, then retry.'
      : fallbackMessage,
    details: message,
  }
}

const assessmentWithUserSelect = '*, users(id, email, name, college, created_at)'

const normalizeAssessment = (row) => {
  const user = row?.users || row?.user || null
  const answers = row?.answers_json || row?.raw_answers || {}
  const storedAnalysis = row?.ai_analysis || row?.ai_analysis_result

  return {
    id: row?.id,
    user_id: row?.user_id,
    payment_status: true,
    created_at: row?.created_at,
    answers_json: answers,
    ai_analysis: storedAnalysis || null,
    user,
  }
}

const getRoute = (params) => {
  const rawPath = params?.path || []
  const pathArray = Array.isArray(rawPath) ? rawPath : [rawPath]
  const route = `/${pathArray.filter(Boolean).join('/')}`
  return route === '/' ? '/' : route.replace(/\/+$/, '')
}

export async function OPTIONS() {
  return jsonResponse({ ok: true })
}

const handleRoute = async (request, { params }) => {
  const method = request.method
  const route = getRoute(params)

  try {
    const supabase = getSupabaseAdmin()

    if ((route === '/' || route === '/root') && method === 'GET') {
      return jsonResponse({
        ok: true,
        app: 'Vektor AI API',
        message: 'Psychometric career architecture API is live',
        routes: ['/api/assessment/questions', '/api/submit-assessment', '/api/generate-roadmap', '/api/results/:id', '/api/history'],
      })
    }

    if (route === '/assessment/questions' && method === 'GET') {
      return jsonResponse({ questions: assessmentQuestions })
    }

    if (route.startsWith('/assessments/') && method === 'GET') {
      const assessmentId = route.split('/')[2]

      const { data, error } = await supabase
        .from('assessments')
        .select(assessmentWithUserSelect)
        .eq('id', assessmentId)
        .single()

      if (error) {
        const status = error.code === 'PGRST116' ? 404 : 500
        return jsonResponse(withSchemaHint(error, 'Assessment not found'), status)
      }

      return jsonResponse({ ok: true, assessment: normalizeAssessment(data) })
    }

    if (route.startsWith('/results/') && method === 'GET') {
      const assessmentId = route.split('/')[2]

      const { data, error } = await supabase
        .from('assessments')
        .select(assessmentWithUserSelect)
        .eq('id', assessmentId)
        .single()

      if (error) {
        const status = error.code === 'PGRST116' ? 404 : 500
        return jsonResponse(withSchemaHint(error, 'Unable to fetch result dossier'), status)
      }

      return jsonResponse({ ok: true, assessment: normalizeAssessment(data) })
    }

    return jsonResponse({ error: `Route ${route} not found` }, 404)
  } catch (error) {
    console.error('Vektor AI API error:', error)
    return jsonResponse({
      error: 'Internal server error',
      details: error?.message || 'Unknown error',
    }, 500)
  }
}

export const GET = handleRoute
export const POST = handleRoute
