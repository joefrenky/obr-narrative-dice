/**
 * Draws a small 3D picture of each kind of die, for the dice bar and the
 * difficulty chips. The pictures are made once when the page opens, from the
 * same models, colors and symbols the dice in the tray use, so they always match.
 */
import {
  DirectionalLight,
  Euler,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  Quaternion,
  Scene,
  Vector3,
  WebGLRenderer,
} from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { DIE_FACES, DIE_KINDS_IN_ORDER } from '../dice/dieFaces';
import type { DieKind } from '../dice/dieTypes';
import { DIE_APPEARANCE } from './dieAppearance';
import { DIE_SHAPE_MODELS, SHAPE_OF_DIE_KIND } from './dieModels';
import { createSymbolPlates } from './symbolPlates';

/** Each picture is this many pixels wide and tall. Big enough to stay sharp on sharp screens. */
const ICON_SIZE_IN_PIXELS = 160;

/** How far the camera sits from the die, in model units. */
const CAMERA_DISTANCE = 5.6;

/** How the die is tilted so you see its top and sides as well as one face. */
const TILT_AROUND_X = -0.55;
const TILT_AROUND_Y = 0.6;

/** Picture addresses (data URLs) of the die icons, by die kind. */
export type DieIconPictures = Record<DieKind, string>;

/**
 * Finds a face worth showing: the first one that has a symbol on it, so the
 * icon shows what the die's symbols look like.
 */
function findFaceToShow(dieKind: DieKind): number {
  const faceIndex = DIE_FACES[dieKind].findIndex(
    (face) =>
      face.success + face.failure + face.advantage + face.threat + face.triumph + face.despair > 0,
  );
  return Math.max(faceIndex, 0);
}

/** Draws every die icon. Takes a moment, because the model files have to load first. */
export async function renderDieIcons(): Promise<DieIconPictures> {
  const renderer = new WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  renderer.setSize(ICON_SIZE_IN_PIXELS, ICON_SIZE_IN_PIXELS);
  renderer.setPixelRatio(1);
  renderer.setClearColor(0x000000, 0);

  // Soft studio lighting, so the shiny coating has something to reflect.
  const scene = new Scene();
  const environmentMaker = new PMREMGenerator(renderer);
  scene.environment = environmentMaker.fromScene(new RoomEnvironment(), 0.04).texture;
  const keyLight = new DirectionalLight(0xffffff, 1.5);
  keyLight.position.set(2, 4, 5);
  scene.add(keyLight);

  const camera = new PerspectiveCamera(30, 1, 0.1, 50);
  camera.position.set(0, 0, CAMERA_DISTANCE);

  const loader = new GLTFLoader();
  const pictures = {} as DieIconPictures;

  for (const dieKind of DIE_KINDS_IN_ORDER) {
    const shapeModel = DIE_SHAPE_MODELS[SHAPE_OF_DIE_KIND[dieKind]];
    const appearance = DIE_APPEARANCE[dieKind];
    const loadedModel = await loader.loadAsync(shapeModel.modelUrl);
    const dieMesh = loadedModel.scene.getObjectByName(shapeModel.meshName) as Mesh;

    // The die: its body and the symbol picture on each face.
    const die = new Group();
    die.add(
      new Mesh(
        dieMesh.geometry,
        new MeshPhysicalMaterial({
          color: appearance.bodyColor,
          roughness: 0.35,
          clearcoat: 0.6,
          clearcoatRoughness: 0.3,
        }),
      ),
    );
    const symbolPlates = createSymbolPlates(dieKind);
    for (const plate of symbolPlates) {
      if (!plate.texture) continue;
      const plateMesh = new Mesh(
        new PlaneGeometry(shapeModel.symbolWidth, shapeModel.symbolWidth),
        new MeshBasicMaterial({
          map: plate.texture,
          transparent: true,
          depthWrite: false,
        }),
      );
      plateMesh.position.set(...plate.position);
      plateMesh.quaternion.set(...plate.turn);
      die.add(plateMesh);
    }

    // Turn the die so the chosen face looks at the camera, then tilt it a little.
    const faceToShow = symbolPlates[findFaceToShow(dieKind)]?.faceNormal ?? new Vector3(0, 0, 1);
    const faceTowardCamera = new Quaternion().setFromUnitVectors(faceToShow, new Vector3(0, 0, 1));
    const tilt = new Quaternion().setFromEuler(new Euler(TILT_AROUND_X, TILT_AROUND_Y, 0));
    die.quaternion.copy(tilt).multiply(faceTowardCamera);

    scene.add(die);
    renderer.render(scene, camera);
    pictures[dieKind] = renderer.domElement.toDataURL('image/png');
    scene.remove(die);
  }

  environmentMaker.dispose();
  renderer.dispose();
  return pictures;
}
