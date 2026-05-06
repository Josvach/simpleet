interface AresResult {
  name: string;
  address: string;
  city: string;
  zip: string;
  dic?: string;
}

export async function fetchFromAres(ico: string): Promise<AresResult | null> {
  try {
    const clean = ico.replace(/\s/g, '');
    const res = await fetch(
      `https://ares.gov.cz/ekonomicke-subjekty-v-be/rest/ekonomicke-subjekty/${clean}`,
    );
    if (!res.ok) return null;
    const data = await res.json();

    const addr = data.sidlo ?? {};
    const street = [addr.nazevUlice, addr.cisloDomovni, addr.cisloOrientacni]
      .filter(Boolean)
      .join(' ');

    return {
      name: data.obchodniJmeno ?? '',
      address: street,
      city: addr.nazevObce ?? '',
      zip: String(addr.psc ?? '').replace(/(\d{3})(\d{2})/, '$1 $2'),
      dic: data.dic,
    };
  } catch {
    return null;
  }
}
