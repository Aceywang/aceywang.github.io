// The layouts and verdicts come from the two builds. Only presentation changes here.
(() => {
  const setup = (root, group, panes, start, change) => {
    if (!root) return;
    const buttons = root.querySelector(group), options = Array.from(buttons.querySelectorAll('button'));
    const content = Array.from(root.querySelectorAll(panes));
    if (!options.length || options.length !== content.length) return;
    const select = index => {
      options.forEach((button, n) => {
        button.setAttribute('aria-pressed', String(n === index));
        content[n].hidden = n !== index;
      });
      change(index);
    };
    options.forEach((button,n) => {
      button.addEventListener('click', () => select(n));
      button.addEventListener('keydown', e => {
        if (e.altKey || e.metaKey || e.ctrlKey) return;
        const prev=(n+options.length-1)%options.length, next=(n+1)%options.length;
        const pos = { ArrowLeft:prev, ArrowRight:next, Home:0, End:options.length-1 }[e.key];
        if (typeof pos !== 'number') return;
        e.preventDefault();
        select(pos);
        options[pos].focus({preventScroll:true});
      });
    });
    select(start);
    root.classList.add('interactive');
    buttons.hidden = false;
  };
  const plan=document.querySelector('.blueprint');
  setup(plan,'.phase-switch','.phase-copy',1,n=>plan.dataset.at=String(n+1));
  setup(document.querySelector('.records'),'.action-test','.decision-result',0,()=>{});
})();
