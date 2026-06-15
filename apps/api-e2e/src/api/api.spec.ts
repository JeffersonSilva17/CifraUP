import axios from 'axios';

describe('GET /health', () => {
  it('should return the standardized health payload', async () => {
    const res = await axios.get('/health');

    expect(res.status).toBe(200);
    expect(res.data).toEqual({
      data: {
        status: 'ok',
      },
    });
  });
});
