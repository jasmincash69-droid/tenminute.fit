export async function onRequest(context) {
  try {
    const res = await fetch('https://spanelv2.andrhino.com/api/v2/appscheduleapi');
    const data = await res.json();
    return new Response(JSON.stringify(data), {
      headers: { 'content-type': 'application/json' },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), {
      status: 500,
      headers: { 'content-type': 'application/json' },
    });
  }
}
