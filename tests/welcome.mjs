// Launch the normal title form. Test fixtures can place the player further
// along the same save without exposing any level selectors in production.
export async function startGame(page,name='Ada'){
  await page.fill('#playerName',name);
  await page.click('#start',{timeout:65000});
  await page.waitForSelector('#intro',{state:'hidden',timeout:30000});
}
export async function seedJourney(page,lead=0,market=false){
  await page.addInitScript(({lead,market})=>{
    if(localStorage.getItem('lagos-run:foundation'))return;
    localStorage.setItem('lagos-run:foundation',JSON.stringify({
      version:1,minute:990,completed:true,checkpoint:'done',lead,quay:market
    }));
    // Account for an already spent dispatch fee so isolated activity
    // checks still start with an empty wallet.
    localStorage.setItem('lagos-run:island:1',JSON.stringify({
      balance:-250,district:{orders:market?0:1}
    }));
  },{lead,market});
}
