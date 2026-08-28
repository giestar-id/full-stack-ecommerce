const key = 'mQluFir3c2e895befeb526019a5GeKKr';

async function testRajaOngkir() {
  try {
    const res = await fetch('https://api.rajaongkir.com/starter/cost', {
      method: 'POST',
      headers: {
        'key': key,
        'content-type': 'application/x-www-form-urlencoded'
      },
      body: new URLSearchParams({
        origin: '153',
        destination: '153',
        weight: '1000',
        courier: 'jne'
      }).toString()
    });
    const data = await res.json();
    console.log(JSON.stringify(data, null, 2));
  } catch (e) {
    console.error(e);
  }
}

testRajaOngkir();
