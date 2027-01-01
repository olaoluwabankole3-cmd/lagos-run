// Measured in the original, unskinned mesh, shared by the two texture tiers.
// Centres, depth, half width, upper and lower arcs, outward slope and iris radius.
// The two final rigs have independently modelled eyes.
export const eyes=[
 [.041,.852,-.040,.851,.002, .0181,.0064,.0068,-.0015,.0073],
 [.047,.764,-.031,.763,-.055, .0178,.0054,.0053,.0017,.0076],
 [.026,.792,-.047,.792,-.064, .0177,.0037,.0040,-.0014,.0067],
 [.054,.816,-.023,.816,-.012, .0165,.0040,.0044,-.0013,.0065],
 [.014,.858,-.063,.858,.006, .0171,.0042,.0041,-.0023,.0067],
 [.047,.853,-.025,.853,.022, .0169,.0050,.0052,.0013,.0067],
 [.033,.785,-.043,.790,-.064, .0168,.0046,.0047,.0015,.0067],
 [.060,.872,-.021,.873,-.046, .0168,.0041,.0044,-.0011,.0064],
 [.045,.852,-.029,.851,-.069, .0167,.0042,.0040,-.0008,.0067],
 [.054,.844,-.019,.844,-.070, .0167,.0042,.0041,-.0013,.0065],
 [.039,.879,-.044,.880,-.007, .0187,.0048,.0052,-.0015,.0070]
];
// Shape the lids around a convex cornea. A closed lid is sampled from the
// person's own skin. Keep the original eye at long range and across UV cuts.
export const eyeDetail=/* glsl */`
  uniform vec4 lidShape;
  uniform float irisRadius;
  uniform vec3 lidTone;
  float band(float x,float width,float aa){
    return 1.-smoothstep(width-aa,width+aa,abs(x));
  }
  vec3 livingEye(vec3 color,vec2 e,vec2 look,float blink,float side,vec3 mood,
                 mat2 basis,vec2 tx,vec2 ty,float aa,out float cornea,out float shine){
    float x=e.x*side/lidShape.x;
    float ax=abs(x),y=e.y-lidShape.w*x;
    float arc=max(0.,1.-x*x);
    float squeeze=clamp(mood.z*.36+max(0.,mood.y)*.11,0.,.55);
    float upper=.89*lidShape.y*pow(arc,.76)*(1.-.12*x)*(1.-squeeze+.13*mood.x)+look.y*.23*arc;
    float lower=-.86*lidShape.z*pow(arc,.82)*(1.+.21*x)*(1.-squeeze);
    float original=lidShape.y*pow(arc,.76)*(1.-.12*x);
    float shut=lower*.55;
    float top=mix(upper,shut,blink),bottom=mix(lower,shut,blink);
    float edge=min(top-y,y-bottom);
    float extent=1.-smoothstep(.88,1.13,ax);
    float sclera=smoothstep(-aa,aa,edge)*extent*(1.-smoothstep(.87,1.,blink));
    // A thin meniscus along the lower lid, and a soft cast shadow under the lashes.
    float shade=mix(.32,1.,smoothstep(0.,.005,top-y))*(1.-.53*x*x);
    float wet=band(y-bottom-.00034,.00026,aa)*extent*(1.-blink);
    vec2 q=(e-look-vec2(0.,.00055))/(irisRadius*1.14);
    float r=length(q);
    float a=atan(q.y,q.x+.00001);
    float radial=.5+.23*sin(a*46.+r*8.)+.16*sin(a*73.-r*3.)+.11*sin(a*21.+r*9.);
    float detail=1.-smoothstep(.00033,.0012,aa);
    float pupil=.416+.17*(1.-portraitLight);
    vec3 iris=mix(vec3(.005,.0029,.002),vec3(.041,.017,.007),
       (.73+(radial-.5)*detail)*smoothstep(pupil-.065,pupil+.045,r)*(1.-smoothstep(.71,.94,r)));
    iris*=1.-.36*q.y;
    vec3 white=mix(vec3(.172,.154,.141),vec3(.121,.068,.048),smoothstep(.54,.97,ax));
    float irisAA=max(.023,aa/irisRadius);
    vec3 eye=mix(max(iris,vec3(.001)),white,smoothstep(.96-irisAA,.96+irisAA,r))*shade;
    // Reproject the upper lid in bind space as it travels. Reject UV seams.
    vec2 delta=basis*vec2(0.,.009+.12*y-e.y);
    float cover=(1.-smoothstep(original+.0005,original+.0035,y))*smoothstep(-lidShape.z-.002,-lidShape.z,y)*extent;
    vec3 lid=textureGrad(map,vMapUv+delta,tx,ty).rgb;
    float valid=1.-smoothstep(.016,.055,length(delta));
    float plausibility=smoothstep(.1,.48,(lid.r-lid.b)/max(.005,lid.r))*(1.-smoothstep(.32,.56,lid.r));
    lid=mix(lidTone*(.9-.24*x*x),lid,.69*plausibility*valid);
    cover=max(cover,blink*extent*band(y,.0067,.0028));
    color=mix(color,lid,cover*(1.-sclera));
    float lash=band(y-top,.00104+.00027*x,aa+.00031)*extent;
    float line=sin(x*62.+sin(x*19.)+y*860.);
    lash=max(lash,detail*extent*smoothstep(.41,.96,line)*band(y-top-.001,.00134,aa)*.47);
    float crease=band(y-top-.0028-.0012*arc,.00041,aa)*extent;
    color*=1.-.25*crease;
    color=mix(color,eye,sclera);
    color*=1.-.74*lash;
    vec3 incident=mat3(viewMatrix)*portraitSun;
    vec2 highlight=vec2(.23,.29)+.145*incident.xy;
    vec2 spec=q-highlight;
    float glint=1.-smoothstep(.085-irisAA,.115+irisAA,length(spec));
    float sky=exp(-dot(spec*vec2(2.7,6.),spec*vec2(2.7,6.)));
    shine=sclera*(.15*sky+glint*(.44+.39*(1.-portraitCloud))*(.4+.6*detail))+.066*wet*arc;
    cornea=sclera;
    return color;
  }
`;

// Local coordinates in metres below the shoulder line. Folds fan out from
// the side seams and bunch above the waist. The vertex and surface relief
// sample the same function. Tension follows this actor's breathing and stride.
export const drape=/* glsl */`
  uniform vec3 clothPose;
  float drapeHeight(vec3 p){
    float side=abs(p.x),drop=-p.y;
    float inside=smoothstep(.025,.15,side);
    float lift=clothPose.x*.006+clothPose.y*p.x*.101;
    float y=drop+lift;
    float flank=side-.14;
    float line=y+flank*(.48+.13*clothPose.y*sign(p.x))+.022*sin(p.x*14.+p.z*7.);
    float ridge=line-.342;
    float crease=.0048*exp(-ridge*ridge*1260.)-.0032*exp(-pow(abs(ridge-.022),2.)*4400.);
    float hem=y-.475-.033*sin(16.*p.x-8.*p.z)+flank*.19;
    float rolls=sin(hem*90.)*.0036*exp(-hem*hem*167.);
    float gather=.0029*sin(78.*p.x+12.*y+sin(p.z*25.))*exp(-pow(abs(y-.21),2.)*60.);
    float shape=(crease+gather)*inside+rolls*(.42+.58*inside);
    return shape*(1.+clothPose.z*.4)*smoothstep(.09,.18,drop)*(1.-smoothstep(.53,.61,drop))
       *(1.-smoothstep(.185,.23,side));
  }
`;
export const clothNormal=/* glsl */`
  vec3 reliefNormal(vec3 n,vec3 sx,vec3 sy,vec2 dh){
    vec3 a=cross(sy,n),b=cross(n,sx);
    float area=dot(sx,a);
    return normalize(n-sign(area)*(dh.x*a+dh.y*b)/max(.00000001,abs(area)));
  }
`;
