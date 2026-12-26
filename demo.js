// The dial on the first screen: what a few key presses do with and without Gentle Volume.
{
  const middle = 200, tickCount = 51;
  const usualStep = 100 / 16;
  const start = 12.5;
  const angle = level => 225 - 270 * level / 100;
  const point = (level, radius) => {
    const radians = angle(level) * Math.PI / 180;
    return [middle + radius * Math.cos(radians), middle - radius * Math.sin(radians)];
  };
  const clamp = level => Math.min(Math.max(level, 0), 100);
  const text = level => `${Math.round(level * 10) / 10}%`;

  // Same rule as VolumeStep.next in the app: go to the next whole step, and use half steps when quiet.
  const gentle = (level, direction) => {
    const isQuiet = direction > 0 ? level < 10 : level <= 10;
    const step = isQuiet ? 0.5 : 1.5;
    const position = level / step, nearest = Math.round(position);
    if (Math.abs(position - nearest) <= 0.1) return clamp((nearest + direction) * step);
    return clamp((direction > 0 ? Math.ceil(position) : Math.floor(position)) * step);
  };
  const usual = (level, direction) => clamp((Math.round(level / usualStep) + direction) * usualStep);

  const ticks = document.getElementById('ticks');
  for (let i = 0; i < tickCount; i++) {
    const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    const level = 100 * i / (tickCount - 1);
    const [x1, y1] = point(level, 134), [x2, y2] = point(level, 152);
    for (const [name, value] of Object.entries({ x1, y1, x2, y2 })) line.setAttribute(name, value.toFixed(2));
    line.level = level;
    ticks.append(line);
  }

  let gentleLevel = start, usualLevel = start, presses = 0;
  const show = () => {
    for (const line of ticks.children) line.setAttribute('stroke', line.level <= gentleLevel + 0.01 ? '#ff9e33' : '#5b6070');
    document.getElementById('knob').style.transform = `rotate(${270 * gentleLevel / 100 - 135}deg)`;
    document.getElementById('usual').style.transform = `rotate(${270 * usualLevel / 100 - 135}deg)`;
    document.getElementById('gentle-level').textContent = text(gentleLevel);
    document.getElementById('usual-level').textContent = text(usualLevel);
  };
  const press = direction => {
    gentleLevel = gentle(gentleLevel, direction);
    usualLevel = usual(usualLevel, direction);
    presses++;
    show();
  };
  const note = document.getElementById('note');
  for (const [id, direction] of [['down', -1], ['up', 1]]) {
    document.getElementById(id).addEventListener('click', () => {
      press(direction);
      note.textContent = `Both started at 12.5%. ${presses} key presses so far.`;
    });
  }

  // Opens three presses in, so that the difference shows right away.
  for (let i = 0; i < 3; i++) press(1);
}
