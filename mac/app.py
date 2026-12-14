"""Optional FastAPI server. The standard library launcher shares this engine."""
from fastapi import FastAPI, HTTPException, Request
from fastapi.responses import FileResponse
import engine

app=FastAPI(title='EvalForge',version='3.0')

def page():
    return FileResponse(engine.ROOT/'index.html')

def asset(request:Request):
    return FileResponse(engine.ROOT.parent/'dist'/request.url.path[1:])

def read(request:Request):
    try:
        return engine.dispatch(request.url.path)
    except LookupError:
        raise HTTPException(404,'Not found')

def write(request:Request,data:dict):
    try:
        return engine.dispatch(request.url.path,data)
    except ValueError as e:
        raise HTTPException(422,str(e))
    except Exception:
        raise HTTPException(422,'Check dataset and model settings.')

for path in engine.PAGES:
    app.add_api_route(path,page,include_in_schema=False)
for path in engine.ASSETS:
    app.add_api_route(path,asset,include_in_schema=False)
for path in ['/sample','/runs','/summary','/datasets-api']:
    app.add_api_route(path,read)

@app.get('/runs/{number}')
def get_run(number:int,request:Request):
    return read(request)

for path in ['/datasets-api','/runs','/draft','/check-model']:
    app.add_api_route(path,write,methods=['POST'])
