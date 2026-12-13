"""Capture the production podcast inspector and renderer at repeatable times."""
import argparse
from pathlib import Path
import subprocess

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[2]
ENGINE = ROOT / 'magnates-studio/public/js/podcast-speaker-split-engine.js'


def asset(name):
    return subprocess.check_output([
        'git', 'show', 'origin/main:magnates-studio/public/assets/podcast-split/' + name
    ], cwd=ROOT)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('output', type=Path, help='Directory for the captured frames')
    parser.add_argument('--browser', default='/usr/bin/chromium')
    args = parser.parse_args()
    args.output.mkdir(parents=True, exist_ok=True)
    media = {name: asset(name) for name in ('host.jpg', 'guest.jpg', 'host.mp4', 'guest.mp4')}
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(executable_path=args.browser, args=['--no-sandbox'])
        page = browser.new_page(viewport={'width': 1280, 'height': 900})
        page.route('http://podcast-review.test/**', lambda route: route.fulfill(
            body=media[route.request.url.rsplit('/', 1)[-1]],
            content_type='video/mp4' if route.request.url.endswith('.mp4') else 'image/jpeg'
        ) if route.request.url.endswith(('.jpg', '.mp4')) else route.fulfill(content_type='text/html', body='''
            <body style="background:#111018;color:white;display:flex;gap:24px;padding:20px">
              <section><main id="tpl-modal-preview-stage" style="position:relative;width:854px;height:480px"></main><select id="tpl-hud-speed-select"><option>1×</option></select></section>
              <aside id="tpl-modal-dynamic-controls" style="width:320px;height:800px;overflow:auto"></aside>
            </body>
        '''))
        page.goto('http://podcast-review.test/')
        page.add_script_tag(path=ENGINE)
        page.evaluate('''() => {
          const id = 'podcast-speaker-split';
          let data = window.getPodcastSpeakerSplitDefaultConfig();
          window.tplGetContextualData = () => data;
          window.tplSetContextualData = (_, next) => { data = next; };
          window.tplMountPodcastSpeakerSplitStage(document.querySelector('main'), data);
          window.tplBuildPodcastSpeakerSplitInspector(document.querySelector('aside'), data);
          window.reviewStep = (time) => {
            for (const selector of ['main', '[data-podcast-preview]']) {
              window.stepPodcastSpeakerSplitAnimation(document.querySelector(selector), id, time, data);
            }
          };
        }''')
        picker = page.locator('#pss-podcast-style')
        for style in picker.locator('option').evaluate_all('(options) => options.map(option => option.value)'):
            picker.select_option(style)
            page.wait_for_function("Array.from(document.querySelectorAll('main video, [data-podcast-preview] video')).every(video => video.readyState >= 2)")
            if style == 'split':
                page.get_by_role('button', name='Mute preview', exact=True).click()
                assert page.locator('main video').first.evaluate('(video) => video.volume') == 0
                page.get_by_role('button', name='Unmute preview', exact=True).click()
            for time in (0.5, 2, 4.5):
                page.evaluate('(time) => window.reviewStep(time)', time)
                page.wait_for_function("Array.from(document.querySelectorAll('main video, [data-podcast-preview] video')).every(video => !video.seeking)")
                for name, selector in [('stage', 'main'), ('sidebar', '[data-podcast-preview]')]:
                    surface = page.locator(selector)
                    surface.locator('img').evaluate_all('(images) => Promise.all(images.map(image => image.decode()))')
                    if style != 'split':
                        assert surface.locator('[data-podcast-composition]').get_attribute('data-podcast-composition') == style
                    surface.screenshot(path=args.output / f'{style}-{time:g}-{name}.jpg', quality=80)
        browser.close()


if __name__ == '__main__':
    main()
