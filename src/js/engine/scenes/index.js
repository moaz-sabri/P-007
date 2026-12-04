import { t } from '../../i18n.js';
import { Balloon } from './balloon.js';
import { Glass } from './glass.js';
import { Nail } from './nail.js';
import { Ingot, Crystal, Ring, Spoon, Can, Pencil, Chip, Weight, Battery, Chalk, Ribbon, Pellet, WireCoil, Beam, IceCube, RustyNail } from './solids.js';
import { Pile, SandPile } from './piles.js';
import { SaltShaker, JarOil, Cylinder } from './containers.js';
import { Crucible, Vial, SodaBubbles, Thermometer } from './vessels.js';
import { Placeholder } from './placeholder.js';
import { FlaskGas, NeonTube, SteamKettle, StoveFlame, AtomUnknown } from './gases.js';

/** registry: اسم المشهد → class */
const registry = {
  balloon: Balloon, glass: Glass, nail: Nail,
  ingot: Ingot, crystal: Crystal, ring: Ring, spoon: Spoon, can: Can, pencil: Pencil, chip: Chip,
  weight: Weight, battery: Battery, chalk: Chalk, ribbon: Ribbon, pellet: Pellet, 'wire-coil': WireCoil,
  beam: Beam, 'ice-cube': IceCube, 'rusty-nail': RustyNail,
  powder: Pile, 'sand-pile': SandPile,
  'salt-shaker': SaltShaker, 'jar-oil': JarOil, cylinder: Cylinder,
  crucible: Crucible, 'spoon-melt': Crucible, vial: Vial, 'soda-bubbles': SodaBubbles, thermometer: Thermometer,
  'flask-gas': FlaskGas, 'neon-tube': NeonTube, 'steam-kettle': SteamKettle, 'stove-flame': StoveFlame,
  'atom-unknown': AtomUnknown,
};

export function createScene(name, props) {
  const Cls = registry[name];
  if (!Cls) console.warn(`مشهد غير معروف: ${name}`);
  try {
    return new (Cls || Placeholder)({ ...props });
  } catch (err) {
    console.error(`فشل بناء المشهد ${name}`, err);
    return new Placeholder({ ...props });
  }
}

/**
 * يحدد المشهد والتسمية واللون لكيان (عنصر أو مركّب) بحالة معينة.
 * الأولوية: force (للتجربة) ← تخصيص الكيان ← افتراضي الفئة.
 * entity.visual (مركّبات): اسم مفتاح بـ visuals.compounds، أو كائن مباشر.
 */
export function resolveVisual(entity, state, V, force) {
  let ov;
  if (entity.kind === 'compound') {
    ov = typeof entity.visual === 'string' ? V.compounds[entity.visual] : entity.visual || V.compounds[entity.symbol];
  } else {
    ov = V.overrides[entity.symbol];
  }
  const group = V.categoryGroup[entity.cat] ?? entity.cat;
  const def = V.defaults[group] ?? {};
  const own = ov && ov[state];
  return {
    scene: force || own || def[state] || def.solid || 'ingot',
    color: own ? ov.color : undefined,
    label: own ? ov.label : `${entity.name} ${t(`state.${state}`)}`,
  };
}
