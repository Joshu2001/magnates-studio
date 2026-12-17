import bpy, math, json, numpy as np, os, sys
from mathutils import Matrix
folder=os.path.abspath(sys.argv[sys.argv.index('--')+1])
d=json.load(open(folder+'/mesh.json'))
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.samples=32;s.cycles.use_denoising=False;s.render.resolution_x=640;s.render.resolution_y=360;s.render.resolution_percentage=100
s.world.use_nodes=True;s.world.node_tree.nodes.get('Background').inputs[0].default_value=(.023,.035,.052,1);s.world.node_tree.nodes.get('Background').inputs[1].default_value=.35;s.view_settings.view_transform='AgX'
def mat(vals):return Matrix(np.array(vals).reshape((4,4)).T.tolist())
papers=[]
for i,c in enumerate(d['cards']):
 v=np.array(c['vertices']).reshape((-1,3));f=np.array(c['indices']).reshape((-1,3));uv=np.array(c['uv']).reshape((-1,2));mesh=bpy.data.meshes.new('paper');mesh.from_pydata(v.tolist(),[],f.tolist());mesh.update()
 ob=bpy.data.objects.new('paper'+str(i),mesh);s.collection.objects.link(ob);ob.matrix_world=mat(c['matrix']);papers.append(ob)
 uv_layer=mesh.uv_layers.new()
 for loop in mesh.loops:uv_layer.data[loop.index].uv=uv[loop.vertex_index]
 for poly in mesh.polygons:poly.use_smooth=True
 m=bpy.data.materials.new('print');m.use_nodes=True;n=m.node_tree.nodes;link=m.node_tree.links;pr=n.get('Principled BSDF');pr.inputs['Roughness'].default_value=.88
 tex=n.new('ShaderNodeTexImage');tex.image=bpy.data.images.load(folder+'/tex'+str(i)+'.png');link.new(tex.outputs['Color'],pr.inputs['Base Color'])
 bumptex=n.new('ShaderNodeTexImage');bumptex.image=bpy.data.images.load(os.path.abspath(os.path.join(os.path.dirname(__file__),'../public/assets/broadsheet-wall/paper-fiber-cinematic.png')),check_existing=True);bumptex.image.colorspace_settings.name='Non-Color'
 bump=n.new('ShaderNodeBump');bump.inputs['Strength'].default_value=.19;bump.inputs['Distance'].default_value=.04;link.new(bumptex.outputs['Color'],bump.inputs['Height']);link.new(bump.outputs['Normal'],pr.inputs['Normal']);mesh.materials.append(m)
def light(name,pos,energy,color,size):
 data=bpy.data.lights.new(name,'AREA');data.energy=energy;data.color=color;data.shape='DISK';data.size=size;ob=bpy.data.objects.new(name,data);s.collection.objects.link(ob);ob.location=pos;ob.rotation_euler=(-ob.location).to_track_quat('-Z','Y').to_euler()
light('key',(-6,4,5),2100,(1,.77,.53),4);light('fill',(5,2,6),260,(.55,.7,1),6);light('rim',(5,1,-5),490,(.65,.8,1),4)
cam=bpy.data.cameras.new('camera');ob=bpy.data.objects.new('camera',cam);s.collection.objects.link(ob);ob.matrix_world=mat(d['camera']);cam.sensor_fit='VERTICAL';cam.angle_y=math.radians(d['fov']);s.camera=ob
cam.dof.use_dof=True;cam.dof.focus_distance=ob.location.length;cam.dof.aperture_fstop=1.4
s.render.film_transparent=True
# Reproduce the browser's three-layer silhouette blur rather than blurring print alone.
for group,indices in [('far',[0,1,3,5]),('hero',[4]),('near',[2])]:
 for i,ob in enumerate(papers):ob.hide_render=i not in indices
 s.render.filepath=folder+'/'+group+'.png';bpy.ops.render.render(write_still=True)

