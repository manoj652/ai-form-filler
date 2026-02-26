import { NextRequest, NextResponse } from 'next/server'
import { Firestore } from '@google-cloud/firestore'
import { AIPlatformClient } from '@google-cloud/aiplatform'

const firestore = new Firestore()
const aiplatform = new AIPlatformClient({
  apiEndpoint: 'us-central1-aiplatform.googleapis.com'
})

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const file = formData.get('file') as File

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 })
    }

    // Extract text from PDF/HTML (simplified)
    const text = `Form file: ${file.name}`

    // Use Gemini to extract fields
    const [response] = await aiplatform.predict({
      endpoint: `projects/${process.env.GCP_PROJECT_ID}/locations/us-central1/publishers/google/models/gemini-1.5-flash-002`,
      instance: {
        contents: [{
          role: 'user',
          parts: [{ text: `Extract form fields from this document. Return a JSON array of field names only:\n\n${text}` }]
        }]
      },
      parameters: { temperature: 0.1, maxOutputTokens: 512 }
    })

    const fieldsText = response.prediction?.candidates?.[0]?.content?.parts?.[0]?.text || '[]'
    const fields = fieldsText.split('\n').filter((f: string) => f.trim().length > 0)

    // Get user profile suggestions from Firestore
    const userProfile: Record<string, string> = {}
    try {
      const doc = await firestore.collection('users').doc('default').get()
      if (doc.exists) {
        Object.assign(userProfile, doc.data())
      }
    } catch (e) {
      console.log('No Firestore profile found')
    }

    return NextResponse.json({ fields, suggestions: userProfile })
  } catch (error) {
    console.error('Error:', error)
    return NextResponse.json({ error: 'Failed to process' }, { status: 500 })
  }
}
