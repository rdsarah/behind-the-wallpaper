// A continuous irregular radial fracture mesh. Each facet shares its edge with
// its neighbours, so no holes or overlapping pieces appear before release.
export function fractureGeometry(width, height) {
  const center=[width*.51,height*.47];
  const rim=[[0,0],[width*.22,0],[width*.49,0],[width*.77,0],[width,0],[width,height*.23],[width,height*.48],[width,height*.79],[width,height],[width*.75,height],[width*.48,height],[width*.21,height],[0,height],[0,height*.77],[0,height*.46],[0,height*.2]];
  const radii=[.19,.43,.72,1];
  const rings=radii.map((r,k)=>rim.map(([x,y],i)=>{
    const t=k===3?1:r+Math.sin(i*3.97+k*2.1)*.055;
    return [center[0]+(x-center[0])*t,center[1]+(y-center[1])*t];
  }));
  const facets=[];
  for(let i=0;i<rim.length;i++){
    const j=(i+1)%rim.length;
    facets.push([center,rings[0][i],rings[0][j]]);
    for(let k=1;k<rings.length;k++){
      const a=rings[k-1][i],b=rings[k][i],c=rings[k][j],d=rings[k-1][j];
      if((i+k)%3===0)facets.push([a,b,c,d]);
      else if((i+k)%2===0)facets.push([a,b,c],[a,c,d]);
      else facets.push([a,b,d],[b,c,d]);
    }
  }
  const crackLines=rim.map((_,i)=>[center,...rings.map(r=>r[i])]);
  const crossLines=rings.slice(0,-1).map(r=>[...r,r[0]]);
  return {center,facets,crackLines,crossLines};
}
