/**
 * The dice tray you see (a wooden tray model from the Savage Worlds Dice
 * roller), and the invisible floor and walls that keep the dice inside it.
 */
import { useGLTF, useTexture } from '@react-three/drei';
import { CuboidCollider, RigidBody } from '@react-three/rapier';
import { SRGBColorSpace, NoColorSpace } from 'three';
import type { Mesh, Texture } from 'three';
import trayModelUrl from '../assets/tray.glb';
import trayColorUrl from '../assets/tray/albedo.jpg';
import trayRoughnessUrl from '../assets/tray/orm.jpg';
import trayNormalUrl from '../assets/tray/normal.jpg';
import { TRAY_INNER_HALF_DEPTH, TRAY_INNER_HALF_WIDTH } from './trayLayout';
import { useTrayWidthStretch } from './useTrayWidthStretch';

/** The model is drawn this many times smaller than its own units. */
const TRAY_MODEL_SCALE = 0.1;

/**
 * The walls and floor are very big and very thick, so a fast die can never
 * slip through them.
 */
const WALL_THICKNESS = 50;
const WALL_SIZE = 100;

/** The floor is pushed up a hair so the dice's contact shadows show. */
const FLOOR_HEIGHT = -WALL_THICKNESS + 0.005;

/** How high the invisible lid is, so dice cannot bounce out of the top. */
const LID_HEIGHT = WALL_THICKNESS + 1.5;

/** Tells the 3D engine how to read a picture that came with a model file. */
function prepareModelTexture(textures: Texture[]) {
  const [colorMap, ...dataMaps] = textures;
  if (colorMap) {
    colorMap.flipY = false;
    colorMap.colorSpace = SRGBColorSpace;
  }
  for (const dataMap of dataMaps) {
    dataMap.flipY = false;
    dataMap.colorSpace = NoColorSpace;
  }
}

/** The tray you see, stretched sideways by `widthStretch` (1 is the normal width). */
function TrayLook({ widthStretch }: { widthStretch: number }) {
  const { nodes } = useGLTF(trayModelUrl);
  const trayMesh = nodes['Cube'] as Mesh;
  const [colorMap, roughnessMap, normalMap] = useTexture(
    [trayColorUrl, trayRoughnessUrl, trayNormalUrl],
    prepareModelTexture,
  );

  return (
    <group scale={[TRAY_MODEL_SCALE * widthStretch, TRAY_MODEL_SCALE, TRAY_MODEL_SCALE]}>
      {/* The model is shifted so that the inside floor of the tray sits at height zero. */}
      <mesh geometry={trayMesh.geometry} position={[0, -0.33, 0]} receiveShadow>
        <meshStandardMaterial
          map={colorMap}
          aoMap={roughnessMap}
          roughnessMap={roughnessMap}
          metalnessMap={roughnessMap}
          normalMap={normalMap}
        />
      </mesh>
    </group>
  );
}

/** The invisible floor, walls and lid. The side walls move out when the tray is stretched. */
function TrayColliders({ widthStretch }: { widthStretch: number }) {
  // The walls sit a little inside the model's wooden edge.
  const wallX = WALL_THICKNESS + TRAY_INNER_HALF_WIDTH * widthStretch;
  const wallZ = WALL_THICKNESS + TRAY_INNER_HALF_DEPTH;

  return (
    <>
      {/* The floor is grippy and a bit bouncy, like leather. */}
      <RigidBody
        type="fixed"
        friction={10}
        restitution={0.5}
        colliders={false}
        userData={{ material: 'leather' }}
      >
        <CuboidCollider
          args={[WALL_SIZE, WALL_THICKNESS, WALL_SIZE]}
          position={[0, FLOOR_HEIGHT, 0]}
        />
      </RigidBody>

      {/* The walls are smoother and very bouncy, so dice do not rest against them. */}
      <RigidBody
        type="fixed"
        friction={1}
        restitution={0.9}
        colliders={false}
        userData={{ material: 'wood' }}
      >
        <CuboidCollider
          args={[WALL_SIZE, WALL_THICKNESS, WALL_SIZE]}
          position={[0, FLOOR_HEIGHT, wallZ]}
          rotation={[Math.PI / 2, 0, 0]}
        />
        <CuboidCollider
          args={[WALL_SIZE, WALL_THICKNESS, WALL_SIZE]}
          position={[0, FLOOR_HEIGHT, -wallZ]}
          rotation={[Math.PI / 2, 0, 0]}
        />
        <CuboidCollider
          args={[WALL_SIZE, WALL_THICKNESS, WALL_SIZE]}
          position={[wallX, FLOOR_HEIGHT, 0]}
          rotation={[0, 0, Math.PI / 2]}
        />
        <CuboidCollider
          args={[WALL_SIZE, WALL_THICKNESS, WALL_SIZE]}
          position={[-wallX, FLOOR_HEIGHT, 0]}
          rotation={[0, 0, Math.PI / 2]}
        />
        <CuboidCollider
          args={[WALL_SIZE, WALL_THICKNESS, WALL_SIZE]}
          position={[0, LID_HEIGHT, 0]}
        />
      </RigidBody>
    </>
  );
}

/** The tray with its physics floor and walls. */
export function TrayModel() {
  const widthStretch = useTrayWidthStretch();

  return (
    <>
      <TrayLook widthStretch={widthStretch} />
      <TrayColliders widthStretch={widthStretch} />
    </>
  );
}
