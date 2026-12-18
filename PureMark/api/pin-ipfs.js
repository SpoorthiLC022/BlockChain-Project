/* global process */
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const pinataApiKey = process.env.PINATA_API_KEY;
  const pinataSecretKey = process.env.PINATA_SECRET_KEY;

  if (!pinataApiKey || !pinataSecretKey) {
    return res.status(503).json({ error: 'Pinata server credentials are not configured' });
  }

  try {
    const metadata = req.body?.metadata;
    if (!metadata || typeof metadata !== 'object') {
      return res.status(400).json({ error: 'metadata object is required' });
    }

    const response = await fetch('https://api.pinata.cloud/pinning/pinJSONToIPFS', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        pinata_api_key: pinataApiKey,
        pinata_secret_api_key: pinataSecretKey,
      },
      body: JSON.stringify({
        pinataContent: metadata,
        pinataMetadata: { name: `PureMark_${metadata.productId || 'product'}` },
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      return res.status(response.status).json({ error: errText || 'Pinata upload failed' });
    }

    const data = await response.json();
    return res.status(200).json({ IpfsHash: data.IpfsHash });
  } catch (err) {
    return res.status(500).json({ error: err.message || 'IPFS proxy error' });
  }
}
