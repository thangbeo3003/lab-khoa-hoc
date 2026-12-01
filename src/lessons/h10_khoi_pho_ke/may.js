// Coordinates in the cutaway, shared by both views. Curvature is exaggerated for visibility.
export function ionPosition(index,t){
  const r=.24+index*.075, a=Math.PI*t;
  return [ .16+r*Math.sin(a), .04+r*(1-Math.cos(a)) ];
}
