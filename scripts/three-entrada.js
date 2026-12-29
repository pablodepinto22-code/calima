// Entrada para generar js/three.min.js (solo lo que usa el juego):
//   npm i three@0.187 esbuild
//   npx esbuild scripts/three-entrada.js --bundle --format=esm --minify --outfile=js/three.min.js
export {
  WebGLRenderer, WebGLRenderTarget, Scene, PerspectiveCamera, OrthographicCamera, Vector2, Vector3, Vector4,
  Color, Matrix3, Matrix4, Quaternion, Euler, Mesh, InstancedMesh, Points, Group, Object3D, BufferGeometry, BufferAttribute,
  Float32BufferAttribute, InstancedBufferAttribute, InstancedBufferGeometry, PlaneGeometry, SphereGeometry, ShaderMaterial, RawShaderMaterial,
  MeshBasicMaterial, MeshLambertMaterial, MeshStandardMaterial, MeshPhysicalMaterial, PMREMGenerator, DirectionalLight, HemisphereLight,
  FogExp2, Texture, CompressedTexture, CompressedArrayTexture, DataArrayTexture, RGBA_ASTC_5x5_Format, RGBA_ASTC_6x6_Format, CanvasTexture, DataTexture, DepthTexture, ShaderChunk, RepeatWrapping, ClampToEdgeWrapping,
  LinearFilter, LinearMipmapLinearFilter, NearestFilter, RGBAFormat, DepthFormat, HalfFloatType, FloatType,
  UnsignedByteType, UnsignedIntType, SRGBColorSpace, NoColorSpace, LinearSRGBColorSpace, NoToneMapping,
  AdditiveBlending, NormalBlending, NoBlending, CustomBlending, OneFactor, ZeroFactor, SrcAlphaFactor,
  OneMinusSrcAlphaFactor, AddEquation, DoubleSide, BackSide, FrontSide, DynamicDrawUsage, PCFShadowMap, Sphere, Box3, RedFormat, Data3DTexture, WebGL3DRenderTarget,
} from 'three';
