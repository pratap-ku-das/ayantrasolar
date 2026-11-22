"use client";
import { Canvas,useFrame,useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { Component,useEffect,useRef,type ReactNode } from "react";
import type { Group } from "three";
type P=[number,number,number];
function Block({size,at,color}:{size:P;at:P;color:string}){return <mesh position={at}><boxGeometry args={size}/><meshStandardMaterial color={color} roughness={.58}/></mesh>;}
function View({roof}:{roof:boolean}){const {camera}=useThree();useEffect(()=>{camera.position.set(...(roof?[6.5,9,8.4]:[7.5,4.6,9]) as P);camera.lookAt(0,1.1,0);},[camera,roof]);return null;}
function Energy({active}:{active:boolean}){const ref=useRef<Group>(null);useFrame(state=>{if(ref.current&&active)ref.current.position.y=2.92+(state.clock.elapsedTime*.65%1)*.8;});return <group ref={ref} position={[0,3.2,0]}>{[-1.15,-.42,.42,1.15].map(x=><mesh key={x} position={[x,0,.28]}><sphereGeometry args={[.038,10,10]}/><meshStandardMaterial color="#a2e6ff" emissive="#0998ff" emissiveIntensity={2}/></mesh>)}</group>;}
function House({hour,reduced}:{hour:number;reduced:boolean}){
 const daylight=Math.max(.14,Math.sin((hour-6)/13*Math.PI));
 return <><ambientLight intensity={.65+daylight*.35}/><directionalLight position={[-5*Math.cos((hour-7)*.23),2+daylight*6,4]} intensity={.62+daylight*2.3} color="#ffd69a"/>
 <Block size={[6,.25,4.8]} at={[0,-.14,0]} color="#35564b"/><Block size={[4,2.46,3]} at={[0,1.23,0]} color="#e6d5b9"/><Block size={[4.35,.19,3.22]} at={[0,2.55,0]} color="#c9ad84"/><Block size={[2.4,.13,.7]} at={[.65,1.62,1.65]} color="#b89a79"/><Block size={[.68,1.5,.06]} at={[.11,.78,1.53]} color="#624634"/>
 {[-1.4,-.7,.76,1.44].map(x=><mesh key={x} position={[x,1.84,1.53]}><boxGeometry args={[.45,.58,.05]}/><meshStandardMaterial color="#0d234b" emissive="#d89038" emissiveIntensity={.58*(1-daylight)}/></mesh>)}
 {[-.94,0,.94].map(z=><group key={z} position={[0,2.79,z]} rotation={[.22,0,0]}>{[-1.42,-.47,.47,1.42].map(x=><group key={x}><Block size={[.9,.055,.76]} at={[x,0,0]} color="#73a3bc"/><Block size={[.83,.02,.69]} at={[x,.04,0]} color="#153f81"/>{[-.19,0,.19].map(d=><Block key={d} size={[.83,.007,.006]} at={[x,.055,d]} color="#7592ba"/>)}</group>)}</group>)}
 {[-2.5,2.55].map(x=><group key={x} position={[x,0,1.05]}><Block size={[.12,.7,.12]} at={[0,.35,0]} color="#785634"/><mesh position={[0,.88,0]}><icosahedronGeometry args={[.45,1]}/><meshStandardMaterial color="#458457" flatShading/></mesh></group>)}
 <Energy active={!reduced}/></>;
}
class Boundary extends Component<{children:ReactNode;onLoss:()=>void},{failed:boolean}>{state={failed:false};static getDerivedStateFromError(){return {failed:true};}componentDidCatch(){this.props.onLoss();}render(){return this.state.failed?null:this.props.children;}}
export default function Scene({hour,roof,reduced,onLoss}:{hour:number;roof:boolean;reduced:boolean;onLoss:()=>void}){
 return <Boundary onLoss={onLoss}><Canvas aria-label="Interactive 3D rooftop model" camera={{position:[7,4.2,8],fov:38}} dpr={[1,1.4]} frameloop={reduced?"demand":"always"} onCreated={({gl})=>gl.domElement.addEventListener("webglcontextlost",onLoss,{once:true})}><color attach="background" args={["#081d42"]}/><House hour={hour} reduced={reduced}/><View roof={roof}/><OrbitControls target={[0,1.1,0]} enablePan={false} minDistance={7} maxDistance={19} maxPolarAngle={Math.PI*.49}/></Canvas></Boundary>;
}
