"""Bake the original Scribble one-shots. Run with Python 3 and NumPy. No build-time dependency."""
from pathlib import Path
import numpy as np
import wave

out=Path(__file__).parent/'Foley'
out.mkdir(exist_ok=True)
R=44100
rng=np.random.default_rng(7238)
pi=np.pi

def clock(d):
    return np.arange(round(d*R))/R

def env(t,attack,decay):
    return (1-np.exp(-t/attack))*np.exp(-t/decay)

def air(d,lo,hi,attack=.005,decay=.06):
    # Random phase filtered foley. Round the band edges to avoid ringing.
    t=clock(d)
    f=np.fft.rfftfreq(len(t),1/R)
    band=np.exp(-(f/hi)**4)*(1-np.exp(-(f/lo)**4))
    x=np.fft.irfft(np.fft.rfft(rng.normal(size=len(t)))*band,n=len(t))
    return x/x.std()*env(t,attack,decay)

def bend(d,f0,f1,slide,decay,attack=.001,rough=.05):
    t=clock(d)
    phase=2*pi*(f1*t+(f0-f1)*slide*(1-np.exp(-t/slide)))
    return (np.sin(phase)+rough*np.sin(phase*2.02)+rough*.45*np.sin(phase*3.13))*env(t,attack,decay)

def tap(f,tail=.035):
    return sum(a*bend(.32,f*r*1.025,f*r,.003,tail/q) for r,a,q in
               [(1,1,1),(1.63,.46,1.54),(2.78,.29,2.8),(4.13,.18,3)])

def mix(*layers):
    x=np.zeros(max(round(at*R)+len(s) for at,s in layers))
    for at,s in layers:
        j=round(at*R)
        x[j:j+len(s)]+=s
    return x

def save(name,*layers,space=.045):
    x=mix(*layers)
    # Early reflections only. Keep transients clear on a small phone speaker.
    x=mix((0,x),(.013,x*space),(.026,x*space*.67),(.041,-x*space*.32))
    # Remove DC and roll off brittle transients above 7 kHz.
    f=np.fft.rfftfreq(len(x),1/R)
    x=np.fft.irfft(np.fft.rfft(x)*(1-np.exp(-(f/48)**4))/np.sqrt(1+(f/7100)**6),n=len(x))
    x=np.tanh(x*1.57/max(abs(x)))*.86
    end=np.flatnonzero(abs(x)>.001)[-1]+int(.016*R)
    x=x[:end]
    x[:24]*=np.linspace(0,1,24)
    x[-420:]*=np.linspace(1,0,420)
    with wave.open(str(out/(name+'.wav')),'wb') as w:
        w.setparams((1,2,R,0,'NONE','NONE'))
        w.writeframes(np.round(x*32767).astype('<i2').tobytes())

def rub(d,lo,hi):
    t=clock(d)
    return air(d,lo,hi,.01,2)*np.sin(pi*t/d)**1.8*(1+.17*np.sin(t*157)+.08*np.sin(t*272))

def drip(f):
    return bend(.14,f*.44,f,.012,.023,.001,.18)

# Ink, enamel, wire and canvas.
save('underline',(0,rub(.46,930,5800)),(.04,rub(.35,320,1900)*.6),(.412,tap(625)*.45))
save('crown',(0,tap(482,.064)),(0,.23*air(.1,1400,5900)),(.001,.52*bend(.64,2790,2735,.014,.144)),(.013,.32*bend(.55,4241,4230,.012,.091)),(.438,.37*tap(553)),(.676,.13*tap(657)))
save('wiggle',(0,rub(.156,460,3500)),(.029,.83*bend(.33,550,255,.076,.092,.018,.24)))
save('peck',(0,tap(618,.013)),(.001,.66*air(.09,1410,7600,.0006,.009)),(.004,.24*bend(.22,1430,1111,.01,.039)),(.007,.58*tap(331,.018)))
save('cut',(0,rub(.09,1250,8900)),(.034,tap(420)*2),(.042,bend(.31,930,172,.039,.075,.001,.31)))
save('wings',*[(i*.113,a*rub(.137,120,1750)) for i,a in enumerate([1,.52,.82,.42,.55,.26])],
     *[(.02+i*.113,a*rub(.091,2300,6600)) for i,a in enumerate([.31,.19,.24,.12,.13,.07])])
save('spray',(0,tap(1130,.009)),(.022,air(1.32,2400,9800,.008,1.7)*(.48+.23*np.sin(clock(1.32)*15))*np.minimum(1,(1.32-clock(1.32))*21)),(.033,rub(1.23,650,2450)*.17),(1.292,.61*tap(870,.014)))
save('carDoor',(0,rub(.135,180,1800)),(.076,tap(302,.032)),(.087,bend(.3,174,83,.015,.056)*2),(.122,.46*tap(699)))
save('jump',(0,rub(.183,370,2680)),(.003,.67*tap(250)),(.018,.68*bend(.242,183,635,.102,.082,.014,.13)))
def grain(n,d):
    return [(rng.uniform(0,d),air(.041,780,5400,.0004,rng.uniform(.001,.008))*rng.uniform(.04,.22)) for _ in range(n)]

for i in range(4):
    save('step'+str(i+1),(0,bend(.154,221+i*9,95+i*7,.008,.031)),
         (.001,air(.142,105,810,.001,.026)*.91),(.006,.24*air(.067,780,3500,.001,.012)),
         (.017+i*.003,.23*rub(.061+i*.007,680,2600)),(.029,tap(252-i*17,.012)*.23),*grain(11,.056))
save('land',(0,bend(.245,217,76,.021,.055,.001,.21)),(.002,.53*air(.13,170,940,.002,.032)),(.029,.62*tap(297)),(.037,.29*rub(.112,880,4200)))
save('wireLand',(0,tap(194,.048)),(.004,air(.18,125,1000,.001,.039)),(.058,tap(299,.032)),(.066,.63*rub(.153,880,4250)),(.11,.35*bend(.2,1060,648,.05,.04)))
# Separate the squeeze from the existing gum snap and the counter.
save('stretch',(0,.7*bend(.17,280,109,.018,.038)),(.01,.19*air(.12,440,1900)),(.027,bend(.18,174,640,.17,.091,.012,.34)*np.linspace(1,.02,len(clock(.18)))))
save('counter',(0,drip(1380)),(.014,.23*bend(.214,2280,2190,.01,.043)))
save('full',(0,drip(1510)),(.07,.6*drip(2180)),(.098,.5*bend(.56,3230,3095,.018,.13)),(.11,.21*bend(.56,4813,4742,.01,.105)))
save('twigs',(0,tap(315,.039)),(.003,.68*air(.14,510,3810,.001,.032)),(.043,tap(478,.017)*.39),(.078,.32*rub(.18,832,4802)),*grain(30,.22))
save('home',(0,air(.45,180,3000,.03,.125)*.26),(.033,tap(415,.17)),(.09,.59*bend(.83,1720,1610,.03,.189)),(.101,.32*bend(.65,2489,2493,.02,.175)))

# Sidewalk reactions. Small and large impacts have different fluid timing.
for heavy in [False,True]:
    d=.42 if heavy else .25
    layers=[(0,bend(.22,210,86,.029,.05)),(.003,air(d,190,1200,.004,.052)*.39),
            (.032,.44*bend(d,117,260,.13,.072,.003,.54))]
    layers+=grain(29 if heavy else 16,d*.72)
    layers.append((.043,air(d,430,2570,.016,.11 if heavy else .056)*.31))
    for i in range(34 if heavy else 16):
        t=rng.uniform(.012,.78*d)
        layers.append((t,drip(rng.uniform(234,1430))*(1-t/d)*.65))
    layers.append((d*.72,.53*drip(523)))
    save('splat' if heavy else 'squish',*layers)
save('water',(0,.87*air(.41,210,1900,.003,.08)),(.019,.51*air(.63,1500,9600,.03,.127)),
     *[(rng.uniform(.022,.49),drip(rng.uniform(670,2610))*rng.uniform(.12,.39)) for _ in range(24)])
save('wash',(0,rub(.37,1450,5600)*.26),(.116,.78*drip(1130)),(.2,drip(1910)),(.23,.28*bend(.46,2940,3013,.021,.092)))
save('door',(0,tap(751,.026)),(.03,tap(245,.049)),(.06,rub(.25,180,2250)*.22),(.085,.24*bend(.34,354,528,.17,.09,.024,.37)))
save('coin',(0,tap(1215,.052)),(.009,.47*bend(.39,3390,3333,.008,.094)),(.059,.61*tap(1563,.047)))
save('talk',(0,.74*drip(628)),(.023,.18*rub(.08,950,2400)))
save('flyer',(0,rub(.242,320,4100)),(.147,tap(203,.044)),(.155,air(.128,310,1800,.001,.019)))
save('complete',(0,rub(.31,220,2800)*.52),(.09,tap(372,.09)),(.129,.71*tap(776,.18)),(.133,.44*bend(.75,2341,2304,.006,.162)))
save('button',(0,tap(692,.014)),(.004,.47*tap(411,.021)),(.002,.18*air(.05,970,4600,.0006,.01)))
save('next',(0,tap(534,.012)),(.003,.39*rub(.075,1120,5100)))
save('map',(0,tap(522,.022)),(.022,.55*bend(.17,360,1070,.045,.043)),(.023,.23*rub(.179,609,3600)))
save('close',(0,rub(.095,610,3200)*.43),(.028,.55*bend(.134,970,390,.047,.039)),(.08,tap(372,.019)))
save('pocket',(0,rub(.18,320,3540)*(.62+.36*np.sin(clock(.18)*534))),(.142,tap(566,.02)))
save('item',(0,tap(825,.026)),(.017,.38*drip(1284)))
