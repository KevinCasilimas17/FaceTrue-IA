from services.ai import face_service
import json

p='face1.jpg'
with open(p,'rb') as f:
    b=f.read()
face = face_service._extract_first_face(b)
print('face is None?', face is None)
print('type:', type(face))
try:
    import numpy as np
    print('is ndarray:', isinstance(face, np.ndarray))
    if isinstance(face, np.ndarray):
        print('shape:', face.shape)
except Exception as e:
    print('inspect error', e)

emb = face_service.extract_face_embedding(b)
print('embedding:', None if emb is None else (len(emb) if hasattr(emb,'__len__') else type(emb)))

# Try verify same image
res = face_service.verify_faces(open('face1.jpg','rb').read(), open('face2.jpg','rb').read())
print('verify res:', json.dumps(res))
