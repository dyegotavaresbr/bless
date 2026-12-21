# Denoise dos mapas de luz (.npy) com o OpenImageDenoise do Blender, filtro RTLightmap
import ctypes, numpy as np, sys, glob, os, cv2
def encher(a, n=8):
    m = (a.max(-1) > 0).astype('f4'); a = a.copy()
    for _ in range(n):
        s = cv2.blur(a * m[..., None], (3, 3)); c = cv2.blur(m, (3, 3))
        nv = (m == 0) & (c > 0); a[nv] = s[nv] / c[nv][:, None]; m[nv] = 1
    return a
L = ctypes.CDLL(sys.argv[1])
L.oidnNewDevice.restype = ctypes.c_void_p
L.oidnNewFilter.restype = ctypes.c_void_p
L.oidnNewFilter.argtypes = [ctypes.c_void_p, ctypes.c_char_p]
L.oidnCommitDevice.argtypes = [ctypes.c_void_p]
L.oidnSetSharedFilterImage.argtypes = [ctypes.c_void_p, ctypes.c_char_p, ctypes.c_void_p, ctypes.c_int, ctypes.c_size_t, ctypes.c_size_t, ctypes.c_size_t, ctypes.c_size_t, ctypes.c_size_t]
L.oidnSetFilterInt.argtypes = [ctypes.c_void_p, ctypes.c_char_p, ctypes.c_int]
L.oidnSetFilterBool.argtypes = [ctypes.c_void_p, ctypes.c_char_p, ctypes.c_bool]
L.oidnCommitFilter.argtypes = [ctypes.c_void_p]; L.oidnExecuteFilter.argtypes = [ctypes.c_void_p]
L.oidnGetDeviceError.argtypes = [ctypes.c_void_p, ctypes.POINTER(ctypes.c_char_p)]
dev = L.oidnNewDevice(1); L.oidnCommitDevice(dev)
for f in sys.argv[2:]:
    a0 = np.load(f).astype('f4'); a = np.ascontiguousarray(encher(a0)); h, w, _ = a.shape
    o = np.zeros_like(a)
    flt = L.oidnNewFilter(dev, b'RT')
    L.oidnSetFilterBool(flt, b'hdr', True)
    L.oidnSetSharedFilterImage(flt, b'color', a.ctypes.data, 3, w, h, 0, 0, 0)
    L.oidnSetSharedFilterImage(flt, b'output', o.ctypes.data, 3, w, h, 0, 0, 0)

    L.oidnCommitFilter(flt); L.oidnExecuteFilter(flt)
    e = ctypes.c_char_p(); 
    if L.oidnGetDeviceError(dev, ctypes.byref(e)): print('ERRO', e.value); continue

    os.makedirs(os.path.dirname(f) + '/dn', exist_ok=True)
    np.save(os.path.dirname(f) + '/dn/' + os.path.basename(f), o.astype('f2')); print('ok', f, flush=True)
