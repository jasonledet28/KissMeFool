#!/usr/bin/env python3
"""READMEs for every character + the combined contact sheet all_poses.png"""
import json, sys
sys.path.insert(0,'/tmp/map/agent_parts2/tools')
from PIL import Image, ImageDraw
from chars import C
ROOT='/tmp/map/agent_parts2/'
DEF={
 'curly_girl':['Left hand on the sheet is a broken scribble (3 loose strokes): right hand is the master, left is its mirror.','Dress is two drawings (bodice + skirt): cut as body + skirt; the skirt top zigzag tucks 28 px under the bodice hem.'],
 'man_with_hat':['Hat and head are one connected drawing: cut along the underside of the brim. Head top is open (flat) under the hat; chin is open.'],
 'cat':['Dress is two drawings (bodice + skirt), as curly girl.','Left ear outer line is faint on the sheet (kept as drawn).'],
 'striped_kid':['Legs have no top line and the outer side line starts 20 px below the inner one: the paper fill there ends in a soft edge with no ink line.','Four small bracket marks "( )" at x 820-841 and 880-901, y 543-564 (between hands and legs) are NOT cut: unclear what they are (pockets? hips?). Owner to say.'],
 'hoodie_kid':['None found. Faint cheek/mouth marks on the face are kept as drawn.'],
 'princess':['Crown and hair are one connected drawing: cut along the crown base line; the hair parting is flat under the crown.','At rest the hair ends hang 19 px over the dress shoulders so the chin meets the neckline (as in the assembled drawing); the standard 10 px would leave a neck gap.'],
 'dog':['Bow tie is fused into the body outline and the ears into the head outline: not separable without cutting through lines, left in place.','Left leg and foot are one fused drawing; the right pair (drawn separate) is the master.'],
 'star_head':['None found. Arms are open at the shoulder end (closed with a straight paper edge, hidden behind the body).'],
 'girl_with_flower':['Head and dress top are ONE fused drawing: cut along the collar line and the inner hair strands; both parts keep those shared lines. Head is kept exactly where drawn (no extra chin overlap).','Dress is two drawings (top + skirt); skirt tucks 22 px under the top.'],
 'alien':['Head/neck and body are ONE fused drawing: cut at the collar line. The neck is open at the bottom, so the body draws OVER the head.'],
 'bear':['Head and body are ONE fused drawing: cut between the chin line and the collar. Ears are part of the head outline.'],
 'cowboy':['Hat, head and poncho are ONE fused drawing: cut under the brim and above the bandana. Head is open top and bottom, so hat and body both draw OVER it.','Right shoulder line of the poncho is too faint for 18 px: closed with a straight paper edge (no ink there). A 1 px break in the bandana top line is bridged.','Both hands are rough and open at the wrist; the right one is in two loose pieces, so the left is the master. Arms are open at the shoulder.','Belt is a separate part laid across the poncho hem (its strap ends are open).'],
 'mushroom':['Cap and stem are ONE fused drawing: cut under the cap line; stem top is open and goes under the cap.','Feet have a gap in the top line where the leg enters (filled, soft edge).'],
 'robot':['Antenna, head, neck and body are ONE connected drawing: cut at the head top line and through the faint gap in the neck. Neck stubs stay on the head and tuck behind the body.','Claw hands are single C-shaped lines: nothing to fill, line only.'],
 'ghost':['ONE-PIECE character: no limbs. body is the whole ghost cut from the assembled drawing in the top row. A 10 px break in its hem (lower left) is bridged with a straight paper edge.','The parts row only has three open fragments (dome, wavy line, skirt) whose widths do not match each other, so they cannot be reassembled: kept as spares (frag_*), not in the rig.'],
 'duck':['Head + neck + chest bell is one closed drawing; the body is a pear with an open neck. How far the bell sits over the body is not shown anywhere on the sheet: 34 px is my judgement.','Legs: upper and lower leg are one drawing (knee line at y 1077), not split.','Feet are open where the leg enters.'],
 'astronaut':['The sheet draws helmet + torso + arms + hands ASSEMBLED as one piece. Helmet is cut from it above the collar ring. The torso there cannot be separated from its arms (kept as spare body_alt_fused).','body is the separate torso box from the parts row: its chest panel is a rougher, smudged redraw (dots and marks differ from the assembled one). Owner may want to redraw or pick.','Legs: upper/lower leg are one drawing with a knee notch, not split. Boots split off at their top line.'],
 'skeleton':['Ribcage has no closed outline at the top and bottom: fill is closed straight between the shoulder tips and between the lowest ribs.','Legs are two bones each (leg_upper, leg_lower) + foot. Arms are one bone each, drawn over the ribcage.','Pelvis holes are filled with paper (they are closed rings).'],
}
ORDER=['curly_girl','striped_kid','hoodie_kid','man_with_hat','princess','cat','dog','star_head','girl_with_flower','bear','alien','cowboy','mushroom','robot','duck','astronaut','skeleton','ghost']
for n in ORDER:
    J=json.load(open(ROOT+n+'/'+n+'_parts.json')); P=J['parts']
    J['defects']=DEF[n]; json.dump(J,open(ROOT+n+'/'+n+'_parts.json','w'),indent=1)
    L=['# %s movable parts'%n,'',J['source']['note'],'','Sheet: /tmp/map/rig/sheet_original.png. Nothing is redrawn: RGB is the sheet\'s own pixels; the only added pixels are even sheet paper inside outlines and a soft edge on open ends.',
       'ONE-PIECE CHARACTER.' if J['one_piece'] else '','## Files','- %s_parts.json (same format as the rabbit pilot, plus kind, open_end, closed_end, defects)'%n,'- parts/*.png','- check_sheet.png: original crop | parts at sheet positions | ink no part covers (red); parts separate with pivots','- pose.png: assembled rest pose at 6x (pose_1x.png at 1x)','- regenerate: python3 /tmp/map/agent_parts2/tools/chars.py %s ; python3 /tmp/map/agent_parts2/tools/finish.py'%n,'',
       '## Parts (draw order, back to front)','| part | parent | master / mirror | open end | closed end |','|---|---|---|---|---|']
    for p in J['draw_order']:
        d=P[p]; L.append('| %s%s | %s | %s | %s | %s |'%(p,' (spare)' if d['optional_spare'] else '',d['parent'] or '-', 'mirror of '+d['mirror_of'] if 'mirror_of' in d else 'cut from sheet',d['open_end'],d['closed_end']))
    L+=['','## Gaps, defects, judgement calls']+['- '+x for x in DEF[n]]
    notes=[(p,P[p]['note']) for p in J['draw_order'] if 'note' in P[p]]
    if notes: L+=['','## Part notes']+['- %s: %s'%x for x in notes]
    L+=['','Red pixels on check_sheet.png are mostly the unused twin of a mirrored pair (the twin is replaced by the flipped master), not lost art.','Joints and rest offsets are estimates from the drawing geometry, as in the pilot. No parts_ink (line-only) variant was made for these characters.']
    open(ROOT+n+'/README.md','w').write('\n'.join(L)+'\n')
S=3; ims=[Image.open(ROOT+n+'/pose_1x.png') for n in ORDER]; ims=[i.resize((i.width*S,i.height*S),Image.NEAREST) for i in ims]
rows=[ORDER[:9],ORDER[9:]]; cw=max(i.width for i in ims)+24; ch=max(i.height for i in ims)+30
c=Image.new('RGB',(cw*9,ch*2),(214,226,200)); d=ImageDraw.Draw(c)
for k,(n,i) in enumerate(zip(ORDER,ims)):
    r,q=divmod(k,9); c.paste(i,(q*cw+(cw-i.width)//2,r*ch+ch-6-i.height)); d.text((q*cw+8,r*ch+4),n+(' (one piece)' if n=='ghost' else ''),fill=(0,0,0))
c.save(ROOT+'all_poses.png'); print(c.size)
