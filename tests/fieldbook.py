"""Isolated Field notes browser regression. Uses the game's own components and event data."""
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
def source(name):
    return (root / 'js' / (name+'.js')).read_text()

with sync_playwright() as driver:
    browser = driver.chromium.launch()
    page = browser.new_page(viewport={'width': 1024, 'height': 680})
    page.set_content('<!doctype html><body>')
    for path in ('game.css', 'field.css'):
        page.add_style_tag(path=str(root/path))
    page.add_script_tag(content=source('ui').split('const wait=')[0]
        +source('fieldplay').split('];')[0]+'];\n'
        +source('fieldnotes').split('{const talk=talkTo')[0]
        +"""const keys=new Set(),P={},done={e8:2},ixJournal=()=>({done}),openBook=()=>ixBook({id:'ta1',n:'May'});
        S={party:[{hp:1}]};W={towns:[{id:'a'}]};openBook();""")
    assert page.locator('.ix-pages small').first.inner_text()=='1/10'
    page.keyboard.press('ArrowDown')
    assert '002' in page.locator('.ix-detail').inner_text()
    page.keyboard.press('PageDown')
    assert '011' in page.locator('.ix-detail').inner_text()
    page.keyboard.press('PageUp')
    page.locator('.ix-list button').nth(5).click()
    assert page.locator('.ix-start').is_disabled()
    page.get_by_label('Progress').select_option(label='Recorded')
    assert 'You chose' in page.locator('.ix-detail').inner_text()
    page.get_by_label('Activity').select_option(label='Arcade')
    page.get_by_text('Clear filters').click()
    page.get_by_label('Activity').select_option(label='Arcade')
    assert page.locator('.ix-list button').count()==2
    assert 'Space to jump' in page.locator('.ix-detail').inner_text()
    page.locator('.ix-pages button').last.click()
    page.locator('.ix-list button').last.click()
    page.get_by_text('Next ready').click()
    assert '098' in page.locator('.ix-detail').inner_text()
    page.locator('.ix-list button').last.click()
    page.get_by_text('Next ready').click()
    assert '001' in page.locator('.ix-detail').inner_text()
    assert 'null' not in page.locator('.ix-detail').inner_text()
    page.screenshot(path='/tmp/fieldbook.png')
    page.get_by_text('Close').click()
    page.evaluate('S.party[0].hp=0;openBook()')
    assert page.locator('.ix-start').is_disabled()
    assert page.get_by_text('Next ready').is_disabled()
    browser.close()
    print('PASS field notes')
