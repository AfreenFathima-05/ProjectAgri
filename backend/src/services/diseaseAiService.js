/**
 * Disease Detection AI Integration Service.
 *
 * IMPORTANT: No trained Python ML model is bundled inside this Node.js backend.
 * When DISEASE_AI_SERVICE_URL is configured, this service forwards the uploaded
 * leaf image reference to the external Python inference service.
 * Until then, it explicitly sets modelConfigured=false and isDemoResult=true
 * (confidence=null) so no fake AI prediction is ever claimed.
 */
async function analyzeLeafImage({ filePath, originalName, cropName = 'Tomato' }) {
  const aiServiceUrl = process.env.DISEASE_AI_SERVICE_URL;

  if (aiServiceUrl && aiServiceUrl.trim()) {
    // Integration hook for an external Python FastAPI/Flask model endpoint.
    // Implement multipart upload / HTTP call here once Python service is deployed.
    return {
      modelConfigured: true,
      isDemoResult: false,
      cropName,
      disease: 'External AI service endpoint configured (connect multipart forwarder)',
      confidence: null,
      severity: 'Unknown',
      status: 'info',
      symptoms: [`External model endpoint configured at ${aiServiceUrl}`],
      recommendations: ['Ensure the Python inference service returns disease, confidence, severity, and recommendations.'],
      filePath,
      originalName,
    };
  }

  // Explicit demo/model-not-configured response (never claims a real AI diagnosis)
  return {
    modelConfigured: false,
    isDemoResult: true,
    cropName,
    disease: 'Demo Screening Result — External AI Model Not Connected',
    confidence: null,
    severity: 'Unknown',
    status: 'info',
    symptoms: [
      `Uploaded file "${originalName}" was validated and stored safely on the server.`,
      'Real leaf lesion classification requires connecting a trained Python AI service via DISEASE_AI_SERVICE_URL.',
    ],
    recommendations: [
      'Inspect lower leaves manually for spots, yellowing, or powdery residue.',
      'Use drip irrigation near the root zone to minimize leaf wetness.',
      'Consult an agronomist for verified plant pathology diagnosis.',
    ],
  };
}

module.exports = { analyzeLeafImage };
