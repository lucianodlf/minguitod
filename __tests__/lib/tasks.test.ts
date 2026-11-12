import { taskProgress, toChecklist, toggleTaskAtLine } from '@/lib/tasks';

describe('toggleTaskAtLine', () => {
  const body = 'Compras\n- [ ] yerba\n- [x] azúcar\n  * [ ] sub';

  it('checks and unchecks tasks by line', () => {
    expect(toggleTaskAtLine(body, 1)).toContain('- [x] yerba');
    expect(toggleTaskAtLine(body, 2)).toContain('- [ ] azúcar');
    expect(toggleTaskAtLine(body, 3)).toContain('  * [x] sub');
  });

  it('leaves non-task lines and out-of-range lines untouched', () => {
    expect(toggleTaskAtLine(body, 0)).toBe(body);
    expect(toggleTaskAtLine(body, 99)).toBe(body);
  });
});

describe('taskProgress / toChecklist', () => {
  it('counts done tasks', () => {
    expect(taskProgress('- [x] a\n- [ ] b\n1. [X] c\ntexto')).toEqual({ done: 2, total: 3 });
  });

  it('turns plain lines into tasks', () => {
    expect(toChecklist('yerba\n- azúcar\n\n- [x] listo')).toBe('- [ ] yerba\n- [ ] azúcar\n\n- [x] listo');
  });
});
