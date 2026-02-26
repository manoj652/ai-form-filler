import { useState } from 'react'
import { useForm } from 'react-hook-form'

interface FormData {
  [key: string]: string
}

function App() {
  const [file, setFile] = useState<File | null>(null)
  const [formFields, setFormFields] = useState<string[]>([])
  const [loading, setLoading] = useState(false)
  const { register, handleSubmit, formState: { errors } } = useForm<FormData>()

  const handleFileUpload = async () => {
    if (!file) return
    setLoading(true)

    try {
      const formData = new FormData()
      formData.append('file', file)

      const res = await fetch('/api/extract-fields', {
        method: 'POST',
        body: formData
      })
      const data = await res.json()
      setFormFields(data.fields || [])
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const onSubmit = async (data: FormData) => {
    setLoading(true)
    try {
      await fetch('/api/fill-form', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fields: data, fileName: file?.name })
      })
      alert('Form filled successfully!')
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-3xl font-bold text-center mb-2">AI Form Filler</h1>
        <p className="text-center text-gray-600 mb-8">Upload a form and let AI fill it for you</p>

        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <label className="block mb-4">
            <span className="text-gray-700">Upload Form (PDF/HTML)</span>
            <input
              type="file"
              accept=".pdf,.html"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className="mt-1 block w-full"
            />
          </label>
          <button
            onClick={handleFileUpload}
            disabled={!file || loading}
            className="w-full bg-blue-600 text-white py-2 rounded disabled:bg-gray-400"
          >
            {loading ? 'Processing...' : 'Extract Fields'}
          </button>
        </div>

        {formFields.length > 0 && (
          <form onSubmit={handleSubmit(onSubmit)} className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-semibold mb-4">Form Fields</h2>
            {formFields.map((field) => (
              <div key={field} className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {field}
                </label>
                <input
                  {...register(field, { required: true })}
                  className="w-full px-3 py-2 border rounded"
                />
                {errors[field] && <span className="text-red-500 text-sm">Required</span>}
              </div>
            ))}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-green-600 text-white py-2 rounded disabled:bg-gray-400"
            >
              {loading ? 'Filling...' : 'Fill Form'}
            </button>
          </form>
        )}
      </div>
    </div>
  )
}

export default App
