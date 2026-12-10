import sys,struct
d=open(sys.argv[1],'rb').read()
assert d[:4]==b'MThd'; L,fmt,n,div=struct.unpack('>IHHH',d[4:14]); p=14
def vlq(p):
    v=0
    while True:
        b=d[p]; p+=1; v=(v<<7)|(b&0x7f)
        if not b&0x80: return v,p
for ti in range(n):
    assert d[p:p+4]==b'MTrk',('bad chunk',ti); ln=struct.unpack('>I',d[p+4:p+8])[0]; q=p+8; end=q+ln; tick=0; ons={}; notes=0; info=[]; eot=False
    while q<end:
        dt,q=vlq(q); tick+=dt; s=d[q]; q+=1
        if s==0xff:
            ty=d[q]; q+=1; l,q=vlq(q); data=d[q:q+l]; q+=l
            if ty==0x2f: eot=True
            elif ty in (3,6): info.append(('name' if ty==3 else 'mark',tick,data.decode()))
            elif ty==0x51: info.append(('bpm',round(60000000/int.from_bytes(data,'big'),2)))
            elif ty==0x58: info.append(('ts',data[0],2**data[1]))
            elif ty==0x59: info.append(('key',int.from_bytes(data[:1],'big',signed=True),data[1]))
        elif s&0xf0 in (0x80,0x90):
            m,v=d[q],d[q+1]; q+=2
            if s&0xf0==0x90 and v>0: ons.setdefault(m,[]).append(tick); notes+=1
            else: assert ons.get(m), ('off without on',m,tick); ons[m].pop()
        elif s&0xf0==0xc0: info.append(('prog',d[q])); q+=1
        else: raise Exception('unknown status %x'%s)
    assert eot and q==end; assert all(not v for v in ons.values()),'hanging notes'
    print('track',ti,'notes',notes,'last tick',tick, info[:8], '...' if len(info)>8 else '')
    p=end
print('OK', n, 'tracks, ppq', div)
