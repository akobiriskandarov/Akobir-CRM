import zipfile,pickle,numpy as np,glob,os,io,time,collections
import onnx,onnxruntime as ort,cv2
from onnx import helper as h,numpy_helper as nh,TensorProto as TP
from scipy import ndimage as nd
def load(p):
    z=zipfile.ZipFile(p); root=z.namelist()[0].split('/')[0]
    class U(pickle.Unpickler):
        def find_class(s,m,n):
            if n=='OrderedDict': return collections.OrderedDict
            if n=='_rebuild_tensor_v2': return lambda st,off,size,stride,*a:(np.frombuffer(st[0],st[1])[off:off+int(np.prod(size))].reshape(size).astype(np.float32))
            if n=='FloatStorage': return np.float32
            if n=='HalfStorage': return np.float16
            raise Exception((m,n))
        def persistent_load(s,pid): return (z.read(f'{root}/data/{pid[2]}'),pid[1])
    d=U(io.BytesIO(z.read(f'{root}/data.pkl'))).load(); return d.get('params',d)
a=load('model/realesr-general-x4v3.pth');b=load('model/realesr-general-wdn-x4v3.pth')
sd={k:.6*a[k]+.4*b[k] for k in a}
nodes=[];init=[];x='x';ids=sorted({int(k.split('.')[1]) for k in sd})
for i in ids:
    w=sd[f'body.{i}.weight'];o=f'o{i}'
    if w.ndim==4:
        init+=[nh.from_array(w,f'w{i}'),nh.from_array(sd[f'body.{i}.bias'],f'b{i}')]
        nodes.append(h.make_node('Conv',[x,f'w{i}',f'b{i}'],[o],pads=[1]*4))
    else:
        init.append(nh.from_array(w.reshape(-1,1,1),f'w{i}'));nodes.append(h.make_node('PRelu',[x,f'w{i}'],[o]))
    x=o
nodes.append(h.make_node('DepthToSpace',[x],['ps'],blocksize=4,mode='CRD'))
init.append(nh.from_array(np.array([1,1,4,4],np.float32),'sc'))
nodes.append(h.make_node('Resize',['x','','sc'],['nn'],mode='nearest',coordinate_transformation_mode='asymmetric',nearest_mode='floor'))
nodes.append(h.make_node('Add',['ps','nn'],['y']))
g=h.make_graph(nodes,'g',[h.make_tensor_value_info('x',TP.FLOAT,[1,3,None,None])],[h.make_tensor_value_info('y',TP.FLOAT,None)],init)
m=h.make_model(g,opset_imports=[h.make_opsetid('',16)]);m.ir_version=8
s=ort.InferenceSession(m.SerializeToString())
for f in sorted(glob.glob('png/*/0[1-4]*.png')):
    im=cv2.imread(f,-1);A=im[...,3].astype(np.float32)
    A=np.clip((A-14)/(240-14),0,1)
    lab,n=nd.label(A>.05);sz=nd.sum(A>.05,lab,range(1,n+1))
    H,W=A.shape
    for i,sl in enumerate(nd.find_objects(lab)):
        touch=sl[0].stop==H or sl[1].stop==W or sl[0].start==0 or sl[1].start==0
        if sz[i]<60 or (touch and sz[i]<.02*sz.max()): A[lab==i+1]=0
    solid=A>.9
    idx=nd.distance_transform_edt(~solid,return_distances=False,return_indices=True)
    rgb=im[...,:3][idx[0],idx[1]]
    t=time.time()
    y=s.run(None,{'x':(rgb[None,...,::-1].transpose(0,3,1,2)/255).astype(np.float32)})[0][0].transpose(1,2,0)[...,::-1]
    y=np.clip(y,0,1)
    lz=cv2.resize(rgb,(W*4,H*4),interpolation=cv2.INTER_CUBIC)/255.
    y=.8*y+.2*lz
    a4=cv2.resize(A,(W*4,H*4),interpolation=cv2.INTER_CUBIC);a4=cv2.GaussianBlur(a4,(0,0),2)
    a4=np.clip((a4-.35)/.45,0,1)
    out=np.dstack([y,a4]);S=3
    out=cv2.resize(out.astype(np.float32),(W*S,H*S),interpolation=cv2.INTER_AREA)
    n=os.path.basename(f)[3:-4].lower();cv2.imwrite(f'up/{n}.png',(np.clip(out,0,1)*255+.5).astype(np.uint8));print(n,out.shape,round(time.time()-t,1),flush=True)
