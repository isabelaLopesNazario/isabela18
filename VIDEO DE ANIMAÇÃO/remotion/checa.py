import subprocess,sys,numpy as np
f=sys.argv[1]; w,h=(108,192) if "9x16" in f else (192,108)
raw=subprocess.run(["ffmpeg","-v","error","-i",f,"-vf",f"scale={w}:{h},format=gray","-f","rawvideo","-"],capture_output=True).stdout
fr=np.frombuffer(raw,np.uint8).reshape(-1,h,w).astype(float)
d=np.abs(np.diff(fr,axis=0)).mean(axis=(1,2))
pul=[i for i in range(1,len(d)-1) if d[i]>25 and d[i]>2.5*max(d[i-1],d[i+1])]
picos=[i for i in range(1,len(d)-1) if d[i]>3*max(d[i-1],d[i+1],1)]
print("quadros",len(fr),"saltos",pul,"picos isolados",picos,"repetidos",int((d==0).sum()),"max %.1f"%d.max())
