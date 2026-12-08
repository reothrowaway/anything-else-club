import ctypes as c
from ctypes import wintypes as w
import pathlib, sys, time
pid=int(sys.argv[1])
user=c.windll.user32
callback=c.WINFUNCTYPE(w.BOOL,w.HWND,w.LPARAM)
windows=[]
@callback
def collect(hwnd,param):
    p=w.DWORD()
    user.GetWindowThreadProcessId(hwnd,c.byref(p))
    if p.value==pid:
        title=c.create_unicode_buffer(512);name=c.create_unicode_buffer(256)
        user.GetWindowTextW(hwnd,title,len(title));user.GetClassNameW(hwnd,name,len(name))
        windows.append((hwnd,title.value,name.value))
    return True
user.EnumWindows(collect,0)
targets=[h for h,t,n in windows if 'QA club perf02' in t and 'OBS' in t and n.startswith('Qt')]
for _ in range(45):
    if targets: break
    time.sleep(1)
    windows.clear()
    user.EnumWindows(collect,0)
    targets=[h for h,t,n in windows if 'QA club perf02' in t and 'OBS' in t and n.startswith('Qt')]
print('QA windows',[(t[:48],bool(user.IsWindowVisible(h)),bool(user.IsWindowEnabled(h))) for h,t,n in windows if t and n.startswith('Qt')])
if targets:
    if len(targets)!=1: raise RuntimeError('Expected exactly one QA OBS main window')
    for h,t,n in windows:
        if t=='New update available' and n.startswith('Qt') and user.IsWindowVisible(h):
            user.PostMessageW(h,0x0010,0,0)
            time.sleep(1)
    if not user.PostMessageW(targets[0],0x0010,0,0): raise c.WinError()
    print('Posted WM_CLOSE to the QA main window.')

else:
    raise RuntimeError('No matching QA OBS main window')
