import e from 'express';
import { authMiddleware } from '../../utils/auth.js';

const router = e.Router();

router.use(authMiddleware);

// box around NYC (includes some of NJ): west, south, east, north
const NYC_AREA = 'rect:-74.2591,40.4774,-73.7002,40.9176';

router.get('/', async (req, res) => {
  const q = req.query.q;

  if (typeof q !== 'string' || q.trim() === '') {
    return res.status(400).json({ message: 'Type a restaurant name to search' });
  }

  // "catering" instead of "catering.restaurant" because name matching works much better with it
  const params = new URLSearchParams({
    categories: 'catering',
    name: q.trim(),
    filter: NYC_AREA,
    limit: '20',
    apiKey: process.env.GEOAPIFY_API_KEY,
  });

  try {
    const response = await fetch(`https://api.geoapify.com/v2/places?${params}`);

    if (!response.ok) {
      // log the details on the server, but never send them (or the key) to the client
      console.error('Geoapify error', response.status);
      return res.status(502).json({ message: 'Restaurant search is not available right now' });
    }

    const data = await response.json();

    // only send the client the fields we use
    const results = [];
    for (const feature of data.features) {
      const place = feature.properties;

      if (!place.name) {
        continue;
      }

      results.push({
        placeId: place.place_id,
        name: place.name,
        address: place.formatted,
        lat: place.lat,
        lon: place.lon,
        source: 'geoapify',
      });
    }

    res.json(results);
  } catch (err) {
    console.error(err);
    res.status(502).json({ message: 'Restaurant search is not available right now' });
  }
});

export default router;
