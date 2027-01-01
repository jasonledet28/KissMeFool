"""Read the standalone editor's 'last' Parts document without opening a web view.

WebKit stores structured clones in IndexedDB. Only the plain arrays, objects and
scalar values in Parts are supported. Refuse a different format instead of
silently substituting stock characters for someone's saved edits.
"""
import sqlite3
import struct


def _read_parts(blob):
    view = memoryview(blob)
    offset = 0
    strings, objects = [], []

    def number(fmt='I'):
        nonlocal offset
        value, = struct.unpack_from('<' + fmt, view, offset)
        offset += struct.calcsize(fmt)
        return value

    def reference(table):
        return table[number('B' if len(table) <= 255 else 'H' if len(table) <= 65535 else 'I')]

    def string(length):
        nonlocal offset
        if length == 0xfffffffe:
            return reference(strings)
        narrow = length & 0x80000000
        end = offset + ((length & 0x7fffffff) if narrow else 2 * length)
        value = bytes(view[offset:end]).decode('latin1' if narrow else 'utf-16-le')
        offset = end
        strings.append(value)
        return value

    def read():
        tag = number('B')
        if tag == 1:
            count = number()
            if count > len(view):
                raise ValueError('Invalid Parts array length')
            array = [None] * count
            objects.append(array)
            while (index := number()) != 0xffffffff:
                array[index] = read()
            if number() != 0xffffffff:
                raise ValueError('Unexpected Parts array fields')
            return array
        if tag == 2:
            obj = {}
            objects.append(obj)
            while (length := number()) != 0xffffffff:
                key = string(length)
                obj[key] = read()
            return obj
        if tag == 16:
            return string(number())
        if tag == 19:
            return reference(objects)
        if tag in (5, 10):
            return number('i' if tag == 5 else 'd')
        if tag in (3, 4, 6, 7, 8, 9, 17):
            return {3: None, 4: None, 6: 0, 7: 1, 8: False, 9: True, 17: ''}[tag]
        raise ValueError('Unexpected Parts value type ' + str(tag))

    if number() != 15:
        raise ValueError('Unsupported WebKit Parts storage version')
    doc = read()
    if offset != len(view) or not isinstance(doc.get('cast'), dict):
        raise ValueError('Invalid Parts snapshot')
    return doc


def saved_parts(origin):
    # Limit reads to the same WebKit origin as the saved scene. Object store
    # IDs change after a library reset, so look up the store by name.
    snapshots = []
    for path in origin.glob('IndexedDB/**/IndexedDB.sqlite3'):
        with sqlite3.connect(path.as_uri() + '?mode=ro', uri=True) as conn:
            name = conn.execute("SELECT value FROM IDBDatabaseInfo WHERE key='DatabaseName'").fetchone()
            if not name or name[0] not in ('ScribbleParts1', 'ScribbleParts1'.encode('utf-16-le')):
                continue
            # Serialized IndexedDB string key for 'last'.
            key = b'\x00\x60\x04\x00\x00\x00' + 'last'.encode('utf-16-le')
            row = conn.execute("""SELECT value FROM Records JOIN ObjectStoreInfo
                ON objectStoreID=ObjectStoreInfo.id WHERE ObjectStoreInfo.name='data' AND hex(key)=?""",
                               (key.hex().upper(),)).fetchone()
            if row:
                snapshots.append(_read_parts(row[0]))
    if len(snapshots) > 1:
        raise ValueError('Multiple saved Parts libraries for the current Studio scene')
    return snapshots[0] if snapshots else None
