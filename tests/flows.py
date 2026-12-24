"""Every journey, in a real browser. Serve the folder first: python3 -m http.server 8123, then python3 tests/flows.py [address]"""
import sys
from common import Run
from playwright.sync_api import sync_playwright
U = sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:8123/'
with sync_playwright() as p:
    r = Run(p.chromium.launch(), U); g = r.page(); r.audit(g, 'phone, day')
    g.click('[data-act=lock]'); r.ok('asks for a spot first', '空位' in g.inner_text('#toast')); g.click('.spot.taken >> nth=0'); r.ok('a taken spot offers the waiting list', '排队' in g.inner_text('.lock'))
    g.click('.spot.open >> nth=0'); r.ok('spot shows mirror, window and coach', g.locator('.sense dd').count() == 3); r.audit(g, 'phone, spot chosen')
    g.click('[data-act=light]'); g.wait_for_timeout(600); r.ok('evening light', g.locator('.plan.eve').count() >= 1); r.audit(g, 'phone, evening'); g.click('[data-act=light]')
    for f in ['core', 'mobility', 'hiit']:
        g.click(f'[data-focus={f}]'); names = {'core': '核心塑形', 'mobility': '舒展灵活', 'hiit': '燃脂冲刺'}; r.ok(f'filter {f} shows only that class', g.locator('.times button').count() > 0 and all(names[f] in x for x in g.locator('.times button').all_inner_texts()) and names[f] in g.inner_text('.coachcard h2'))
    g.click('[data-focus=all]'); g.click('.week button >> nth=2'); g.click('.times button >> nth=3'); r.ok('evening class turns the lights on', 'eve' in g.get_attribute('html', 'data-light'))
    if not g.locator('.spot.mine').count(): g.focus('.spot.open >> nth=0'); g.keyboard.press('Enter')
    r.ok('spots work from the keyboard', g.locator('.spot.mine').count() == 1); g.click('[data-pay=pack]'); r.ok('pack price on the button', '1,580' in g.inner_text('.lock'))
    no = g.get_attribute('.spot.mine', 'data-spot'); g.click('[data-act=lock]'); g.wait_for_timeout(700); r.audit(g, 'phone, confirming'); g.fill('#name', ''); g.click('[data-act=book]'); r.ok('asks for a name', '称呼' in g.inner_text('#toast')); g.click('[data-note=back]'); g.click('[data-note=postnatal]'); g.fill('#name', '<i>小禾'); g.click('[data-act=book]'); r.ok('instant confirmation', '位置是你的了' in g.inner_text('.done')); r.audit(g, 'phone, booked')
    o = g.context.new_page(); o.set_viewport_size({'width': 390, 'height': 844}); o.goto(U + '#owner'); o.wait_for_timeout(300); row = o.locator('.list li', has_text='<i>小禾').inner_text(); r.ok('roster has the name, spot and alerts', all(x in row for x in [no, '腰椎注意', '产后恢复'])); r.audit(o, 'phone, studio')
    b = o.inner_text('.fill span'); o.click(f'[data-in="{no}"]'); r.ok('check-in counts', o.inner_text('.fill span') != b); g.wait_for_timeout(250); r.ok('customer sees the check-in', '签到了' in g.inner_text('.done')); g.click('[data-act=again]'); r.ok('that spot is now taken', 'taken' in g.get_attribute(f'[data-spot="{no}"]', 'class')); r.ok('the pack is on the card', '9' in g.inner_text('.balance'))
    w = g.locator(f'.spot.taken:not([data-spot="{no}"])').first; wn = w.get_attribute('data-spot'); w.click(); g.click('[data-act=lock]'); g.click('[data-act=book]'); r.ok('waiting list joined', '排队中' in g.inner_text('.mylist')); r.audit(g, 'phone, my classes'); o.wait_for_timeout(250); o.click('[data-swap]'); g.wait_for_timeout(250); r.ok('the studio can give a waiting customer the spot', '排队中' not in g.inner_text('.mylist') and g.locator('.mylist li').count() == 2)
    g.click('[data-drop] >> nth=0'); g.wait_for_timeout(150); r.ok('cancelling puts the class back on the pack', '10' in g.inner_text('.card .left') and g.locator('.mylist li').count() == 1); m = lambda k: g.click(f'.menu [data-page={k}]')
    m('week'); g.wait_for_timeout(100); r.ok('35 classes on the timetable', g.locator('.slot').count() == 35); r.audit(g, 'phone, timetable'); m('coaches'); r.audit(g, 'phone, coaches'); m('studio'); r.audit(g, 'phone, reformer'); k0 = g.inner_text('.load'); g.click('[data-spring=c]'); g.wait_for_timeout(300); r.ok('springs add up', '18.5' in g.inner_text('.load') and k0 != g.inner_text('.load')); m('coaches'); g.click('.coaches article >> nth=2 >> .next button >> nth=0'); r.ok('book from a coach', '大周' in g.inner_text('.coachcard h2'))
    o.click('[data-lang=en]'); o.wait_for_timeout(700); r.ok('studio in English', 'Lower back' in o.inner_text('.list')); r.audit(o, 'phone, studio in English')
    for w, h in [(360, 740), (768, 1024), (1440, 900)]: r.audit(r.page(w, h, '?lang=en'), f'{w} wide, English')
    s = r.page(900, 1200, 'slides/'); r.ok('five cards', s.locator('.card').count() == 5); s.click('.clean'); r.ok('clean mode hides the controls', not s.is_visible('.bar') and s.locator('.slot.on').count() == 1); bb = s.locator('.card >> visible=true').bounding_box(); r.ok('card is exactly 3:4', abs(bb['width'] / bb['height'] - .75) < .001); s.keyboard.press('ArrowRight'); r.ok('arrow turns the page', s.is_visible('#s2')); s.keyboard.press('Escape'); r.ok('Esc brings the controls back', s.is_visible('.clean'))
    r.end()
