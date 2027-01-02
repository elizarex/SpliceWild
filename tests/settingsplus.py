"""Isolated options UI. Exercise real controls without drawing a 3D world."""
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
with sync_playwright() as p:
    b = p.chromium.launch()
    page = b.new_page(viewport={"width": 900, "height": 600})
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.set_content('<div id="talk"></div><div id="sheet" hidden><div id="panel"><h2 id="ptitle"></h2><div id="pbody"></div><button id="pclose"></button></div></div><div id="toasts"></div>')
    page.add_script_tag(path=root / 'js/ui.js')
    page.add_script_tag(content="""
        S={coins:42};snd=()=>{};
        const U={uSort:{value:1},uToon:{value:1}}, SLOT=1, SLT_N=6;
        function picSet(v){picSet.on=v} picSet.on=true;
        function toonSet(v){U.uToon.value=Number(v)}
        function cleanSave(d){return JSON.parse(JSON.stringify(d))}
        function save(){window.lastSave=JSON.stringify(S)}
        function saveInfo(){return 'Test'}
        function tfOptions(){return []}
        function captureOptions(){return []}
    """)
    page.add_script_tag(path=root / 'js/settingsplus.js')
    assert not errors, errors
    page.evaluate('settingsPanel()')
    page.fill('#savecode', 'keep me')
    groups = page.get_by_role('group')
    assert groups.count() == 10
    for group in groups.all():
        button = group.get_by_role('button').last
        button.focus()
        button.press('Enter')
        assert button.get_attribute('aria-pressed') == 'true'
        assert button.evaluate('b=>b===document.activeElement')
    assert page.input_value('#savecode') == 'keep me'
    assert page.evaluate('U.uSort.value===0&&!U.uToon.value&&!picSet.on')
    page.evaluate('S=cleanSave(JSON.parse(lastSave));settingsPanel()')
    assert all(g.get_by_role('button').last.get_attribute('aria-pressed') == 'true' for g in groups.all())
    page.get_by_role('button', name='Reset Audio').click()
    assert page.evaluate('!S.mute&&S.music==="normal"&&S.fast&&S.timing==="auto"')
    for button in page.get_by_role('button', name='Reset').all():
        button.click()
    assert page.evaluate('U.uSort.value===1&&U.uToon.value===1&&picSet.on&&S.coins===42')
    assert all(g.get_by_role('button').first.get_attribute('aria-pressed') == 'true' for g in groups.all())
    assert page.evaluate('cleanSave({music:5,timing:"bad",mute:"false",bmode:[],fast:{}})') == {
        'music':'normal','timing':'normal','mute':False,'bmode':'classic','fast':False}
    assert not errors, errors
    print('PASS ten controls, keyboard focus, resets, persistence and invalid inputs')
    b.close()
