"""Price list and quote maths for the offer deck. Change prices here, nowhere else.

Board: free 30-60 day pilot, then a monthly fee, paid only if the pilot shows it earns more than it costs.
Fee: $200 a month baseline, whatever the size. Anything beyond the baseline (large or multi-outlet properties,
extra setup) is quoted per case: set offer.overrideUSD in the profile.
Extras are quoted per business (price set by Oren in the profile's offer.extras, or left as "quoted separately").

Hotels: business.rates (perNight) x typicalStayNights x otaCommissionPct gives the commission a direct stay saves.
Shops: business.typicalSale {item, price} gives the sale value. Break-even in sales needs business.marginPct
(the profit on a sale); without it the deck says "depends on your margin (to confirm)". Sale value is not profit."""
import math

BASE_USD = 200

CATALOG = {
    'board': {'name': 'Unified Smart Board', 'what': 'Every guest message on one board, with an owner, a timer and a ready reply with a Book Direct link. Staff send everything.',
              'short': 'Every guest message on one board, with an owner, a timer and a ready reply. Staff send.',
              'price': 'formula'},
    'fixlist': {'name': 'Website fix list', 'what': 'The leaks I found on your site and listings, with how to fix each one.',
                'short': 'The leaks I found on your site and listings, and how to fix each one.', 'price': 'free'},
    'qa_chat': {'name': 'Smart Q&A chat (opt-in)', 'what': 'Answers simple FAQs on your site automatically (hours, prices, directions). Anything else goes to the board for staff.',
                'short': 'Answers simple FAQs on your site. Anything else goes to the board for staff.', 'price': 'quoted'},
}


def board_usd(units=None):
    return BASE_USD


def money(n, cur, loc='en-US'):
    s = '{:,.0f}'.format(n)
    if loc.endswith(('-DE', '-IT', '-ES', '-ID')):
        s = s.replace(',', '.')
    return cur + s


def quote(profile):
    """Everything the deck's cost, offer and quote slides need, computed from the profile."""
    biz, loc, off = profile['business'], profile['locale'], profile.get('offer', {})
    cur, nl = loc['currency'], loc.get('numberLocale', 'en-US')
    fx = off.get('usdToLocal')                       # e.g. 60 for PHP; None if the business prices in USD
    units = biz.get('units') or 0
    usd = off.get('overrideUSD') or board_usd(units)
    local = usd * fx if fx else usd
    rates = sorted(r['perNight'] for r in biz.get('rates', []) if r.get('perNight'))
    nights = biz.get('typicalStayNights', 3)
    pct = biz.get('otaCommissionPct', 18)
    q = {'units': units, 'unitName': biz.get('unitName', 'rooms'), 'usd': usd, 'local': local,
         'usdText': '$%s' % '{:,}'.format(usd), 'localText': money(local, cur, nl) if fx else '$%s' % '{:,}'.format(usd),
         'formula': '$%d a month after the free pilot' % usd + (' (quoted for this business)' if off.get('overrideUSD') else ''),
         'pilotDays': off.get('pilotDays', '30 to 60'), 'pct': pct, 'nights': nights}
    if rates:
        stay = rates[0] * nights
        comm = stay * pct / 100
        q.update(stay=stay, stayText=money(stay, cur, nl), commission=comm, commissionText=money(comm, cur, nl),
                 breakEvenStays=math.ceil(local / comm) if comm else None, rate=rates[0], rateText=money(rates[0], cur, nl))
    sale = biz.get('typicalSale')
    if sale and sale.get('price'):
        m = biz.get('marginPct')
        q.update(sale=sale['price'], saleText=money(sale['price'], cur, nl), saleItem=sale.get('item', 'a typical sale'),
                 marginPct=m, breakEvenSales=math.ceil(local / (sale['price'] * m / 100)) if m else None)
    bo = off.get('board', {})
    q['board'] = {k: bo.get(k, CATALOG['board'][k]) for k in ('name', 'what', 'short')}
    extras = []
    for e in off.get('extras', []):
        c = CATALOG.get(e['id'], {'name': e['id'], 'what': e.get('what', '')})
        p = e.get('price')
        extras.append({'name': e.get('name', c['name']), 'what': e.get('what', c['what']), 'short': e.get('short', c.get('short', c['what'])),
                       'price': (money(p, '$') + ' / month') if isinstance(p, (int, float)) else (p or 'Quoted separately')})
    q['extras'] = extras
    return q


if __name__ == '__main__':
    import json, sys
    print(json.dumps(quote(json.load(open(sys.argv[1], encoding='utf-8'))), ensure_ascii=False, indent=2))
