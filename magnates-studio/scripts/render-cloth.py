import bpy, math, json, numpy as np, os, sys
from mathutils import Matrix
folder=os.path.abspath(sys.argv[sys.argv.index('--')+1])
d=json.load(open(folder+'/mesh.json'))
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.samples=32;s.cycles.use_denoising=False;s.render.resolution_x=d.get('width',640);s.render.resolution_y=d.get('height',360);s.render.resolution_percentage=100
s.world.use_nodes=True;s.world.node_tree.nodes.get('Background').inputs[0].default_value=(.023,.035,.052,1);s.world.node_tree.nodes.get('Background').inputs[1].default_value=.35;s.view_settings.view_transform='AgX'
def mat(vals):return Matrix(np.array(vals).reshape((4,4)).T.tolist())
papers=[]
for i,c in enumerate(d['cards']):
 v=np.array(c['vertices']).reshape((-1,3));f=np.array(c['indices']).reshape((-1,3));uv=np.array(c['uv']).reshape((-1,2));mesh=bpy.data.meshes.new('paper');mesh.from_pydata(v.tolist(),[],f.tolist());mesh.update()
 ob=bpy.data.objects.new('paper'+str(i),mesh);s.collection.objects.link(ob);ob.matrix_world=mat(c['matrix']);papers.append(ob)
 if c.get('thickness',0)>0:
  solid=ob.modifiers.new('Paper thickness','SOLIDIFY');solid.thickness=c['thickness'];solid.offset=-1
 ob.visible_shadow=c.get('castShadow',True)
 uv_layer=mesh.uv_layers.new()
 for loop in mesh.loops:uv_layer.data[loop.index].uv=uv[loop.vertex_index]
 for poly in mesh.polygons:poly.use_smooth=True
 m=bpy.data.materials.new('print');m.use_nodes=True;n=m.node_tree.nodes;link=m.node_tree.links;pr=n.get('Principled BSDF');pr.inputs['Roughness'].default_value=c.get('roughness',.88);pr.inputs['Specular IOR Level'].default_value=c.get('reflectivity',15)/100
 tex=n.new('ShaderNodeTexImage');tex.image=bpy.data.images.load(folder+'/tex'+str(i)+'.png');link.new(tex.outputs['Color'],pr.inputs['Base Color'])
 bumptex=n.new('ShaderNodeTexImage');bumptex.image=bpy.data.images.load(folder+'/bump'+str(i)+'.png',check_existing=True);bumptex.image.colorspace_settings.name='Non-Color'
 bump=n.new('ShaderNodeBump');bump.inputs['Strength'].default_value=.3;bump.inputs['Distance'].default_value=c.get('bumpScale',.02);link.new(bumptex.outputs['Color'],bump.inputs['Height']);link.new(bump.outputs['Normal'],pr.inputs['Normal']);mesh.materials.append(m)
def light(name,pos,energy,color,size):
 data=bpy.data.lights.new(name,'AREA');data.energy=energy;data.color=color;data.shape='DISK';data.size=size;ob=bpy.data.objects.new(name,data);s.collection.objects.link(ob);ob.location=pos;ob.rotation_euler=(-ob.location).to_track_quat('-Z','Y').to_euler()
# Cycles area-light approximation of the browser's directional key and hemisphere fill.
l=d.get('light',{});key=l.get('position',[-6,4,5]);color=l.get('color',[1,.77,.53]);
light('key',key,2100*l.get('intensity',1.677)/1.677,color, max(1.5,l.get('radius',3)*1.1));light('fill',(5,2,6),260*l.get('fill',.24)/.24,(.55,.7,1),6);light('rim',(5,1,-5),490*l.get('rim',.35)/.35,(.65,.8,1),4)
cam=bpy.data.cameras.new('camera');ob=bpy.data.objects.new('camera',cam);s.collection.objects.link(ob);ob.matrix_world=mat(d['camera']);cam.sensor_fit='VERTICAL';cam.angle_y=math.radians(d['fov']);s.camera=ob
cam.dof.use_dof=False
s.render.film_transparent=True
# Match the browser's dynamically ordered transparent depth layers.
for idx in range(len(papers)):
 for i,ob in enumerate(papers):
  ob.hide_render=not d['cards'][i].get('visible',True)
  ob.visible_camera=i==idx
 s.render.filepath=folder+'/layer'+str(idx)+'.png';bpy.ops.render.render(write_still=True)
