import math, datetime
LAT, LON, TZ = -4.8417, -37.2523, -3
def sunpos(y, mo, d, h, lat=LAT, lon=LON, tz=TZ):
    """elevação e azimute (graus, a partir do norte, horário) — algoritmo NOAA."""
    doy = datetime.date(y, mo, d).timetuple().tm_yday
    g = 2*math.pi/365*(doy - 1 + (h - 12)/24)
    eq = 229.18*(.000075 + .001868*math.cos(g) - .032077*math.sin(g) - .014615*math.cos(2*g) - .040849*math.sin(2*g))
    de = .006918 - .399912*math.cos(g) + .070257*math.sin(g) - .006758*math.cos(2*g) + .000907*math.sin(2*g) - .002697*math.cos(3*g) + .00148*math.sin(3*g)
    tst = h*60 + eq + 4*lon - 60*tz
    ha = math.radians(tst/4 - 180); la = math.radians(lat)
    cz = math.sin(la)*math.sin(de) + math.cos(la)*math.cos(de)*math.cos(ha); z = math.acos(max(-1, min(1, cz)))
    az = math.degrees(math.atan2(math.sin(ha), math.cos(ha)*math.sin(la) - math.tan(de)*math.cos(la))) + 180
    return round(90 - math.degrees(z), 1), round(az % 360, 1)
if __name__ == '__main__':
    for d in ((2026, 12, 21), (2026, 3, 20), (2026, 6, 21)):
        print(d, [sunpos(*d, h) for h in (6, 8, 12, 17)])
