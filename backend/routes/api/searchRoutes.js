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

  // the autocomplete API answers in about 1 second, the Places API name search took about 15
  const params = new URLSearchParams({
    text: q.trim(),
    type: 'amenity',
    filter: NYC_AREA,
    limit: '20',
    format: 'json',
    apiKey: process.env.GEOAPIFY_API_KEY,
  });

  try {
    const response = await fetch(`https://api.geoapify.com/v1/geocode/autocomplete?${params}`);

    if (!response.ok) {
      // log the details on the server, but never send them (or the key) to the client
      console.error('Geoapify error', response.status);
      return res.status(502).json({ message: 'Restaurant search is not available right now' });
    }

    const data = await response.json();

    // only send the client the fields we use
    const results = [];
    for (const place of data.results) {
      // autocomplete also finds schools, hospitals, and parks, keep only places to eat and drink
      const isFood = typeof place.category === 'string' && place.category.startsWith('catering');

      if (!isFood || !place.name) {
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
