"""Run three Chromium passes with Playwright and a simulated account API."""
import argparse
from pathlib import Path
import subprocess


DRIVER = r"""
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { chromium } = require(process.env.RG_PLAYWRIGHT || 'playwright');
(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.RG_CHROMIUM || undefined,
    args: ['--no-sandbox']
  });
  try {
    const page = await browser.newPage({viewport:{width:1365,height:768}});
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.setContent('<button id="btn-auth-login">Log in</button><button id="btn-auth-user">Profile</button>');
    await page.addStyleTag({path:'public/css/regaarder-auth.css'});
    await page.evaluate(() => {
      window.user = {name:'Alex Rivera',email:'alex@example.com'};
      window.RegaarderEntitlements = {
        getUser:() => window.user,
        getEntitlements:() => ({planName:'Free',remainingExports:5}),
        refresh:async () => {}
      };
      window.calls = [];
      window.rgUrl = target => { window.oauthTarget = target; return '#google'; };
      window.fetch = async (url, options) => {
        window.calls.push([url, options.method]);
        window.user = null;
        return {ok:true,json:async () => ({success:true})};
      };
    });
    const shell = fs.readFileSync('public/js/regaarder-shell.js','utf8');
    const start = shell.indexOf(' const signupBtn = document.getElementById');
    const end = shell.indexOf(' // Add legal & pricing',start);
    assert.ok(start >= 0 && end > start);
    await page.addScriptTag({content:'(() => {\n'+shell.slice(start,end)+'\n})();'});
    const mode = process.argv[1];
    if (mode === 'login') {
      await page.locator('#btn-auth-login').click();
      const dialog = page.getByRole('dialog',{name:'Welcome back'});
      assert.equal(await dialog.locator('.rm-auth-glimmer').count(),0);
      const left = await dialog.locator('.rm-auth-welcome').boundingBox();
      const right = await dialog.locator('.rm-auth-frame').boundingBox();
      assert.ok(left.x < right.x && Math.abs(left.y-right.y) < 2);
      assert.equal(await dialog.getByRole('button',{name:'Log in',exact:true}).evaluate(el=>getComputedStyle(el).borderRadius),'7px');
      await dialog.getByRole('button',{name:'Continue with Google'}).click();
      assert.equal(await dialog.getByRole('status').evaluate(el=>getComputedStyle(el).color),'rgb(168, 165, 180)');
      assert.match(await page.evaluate(() => window.oauthTarget), /^\/api\/auth\/oauth\/google\?next=/);
      await dialog.getByRole('button',{name:'Create an account'}).click();
      await page.getByLabel('Full name').waitFor();
      await page.setViewportSize({width:390,height:720});
      assert.ok((await page.locator('.rm-auth-layout').boundingBox()).width <= 390);
      await page.keyboard.press('Escape');
      assert.equal(await page.locator('#rg-auth-modal').isVisible(),false);
    } else {
      await page.locator('#btn-auth-user').click();
      const profile = page.locator('.rm-profile-popover');
      await profile.getByText('Free plan').waitFor();
      if (mode === 'profile') {
        await page.keyboard.press('Escape');
        assert.equal(await profile.isVisible(),false);
        await page.locator('#btn-auth-user').click();
        await profile.getByRole('button',{name:'Log out'}).click();
        const logout = page.getByRole('dialog',{name:'Log out?'});
        assert.deepEqual(await page.evaluate(()=>window.calls),[]);
        await logout.getByRole('button',{name:'Cancel'}).click();
        assert.deepEqual(await page.evaluate(()=>window.calls),[]);
        await page.locator('#btn-auth-user').click();
        await profile.getByRole('button',{name:'Log out'}).click();
        await logout.getByRole('button',{name:'Log out',exact:true}).click();
        await logout.waitFor({state:'hidden'});
        assert.deepEqual(await page.evaluate(()=>window.calls),[['/api/auth/logout','POST']]);
        await profile.waitFor({state:'hidden'});
      } else {
        await profile.getByRole('button',{name:'Account settings'}).click();
        const account = page.getByRole('dialog',{name:'Account settings'});
        await account.getByText('5 exports remaining this month').waitFor();
        assert.equal(await page.getByLabel('Type DELETE to confirm').isVisible(),false);
        await account.getByRole('button',{name:/Delete account/}).click();
        const deletion = page.getByRole('dialog',{name:'Delete account',exact:true});
        const confirm = deletion.getByRole('button',{name:'Delete account',exact:true});
        assert.ok(await confirm.isDisabled());
        await deletion.getByLabel(/Type DELETE/).fill('delete');
        assert.ok(await confirm.isDisabled());
        await deletion.getByRole('button',{name:'Cancel'}).click();
        assert.deepEqual(await page.evaluate(()=>window.calls),[]);
        await account.getByRole('button',{name:/Delete account/}).click();
        await deletion.getByLabel(/Type DELETE/).fill('DELETE');
        await confirm.click();
        assert.deepEqual(await page.evaluate(()=>window.calls),[['/api/auth/account','DELETE']]);
        await account.waitFor({state:'hidden'});
      }
    }
    assert.deepEqual(errors,[]);
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
"""


class SignInReference:
    """Check the split layout, styling, signup and neutral provider status."""
    mode = "login"


class AccountSettingsReference:
    """Check plan information and the separate typed confirmation."""
    mode = "account"


class ProfileMenuReference:
    """Check access from the avatar, dismissal and direct logout."""
    mode = "profile"


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.parse_args()
    root = Path(__file__).resolve().parents[1]
    for check in (SignInReference(), AccountSettingsReference(), ProfileMenuReference()):
        subprocess.run(["node", "-e", DRIVER, check.mode], cwd=root, check=True, timeout=45)
        print(f"{type(check).__name__} passed", flush=True)
