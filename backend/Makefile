.PHONY: install test lint flake8

install:
	python -m pip install -r requirements.txt

lint:
	python -m py_compile app.py routes.py models.py make_admin.py

flake8:
	python -m flake8 --select=E,W,F app.py routes.py models.py make_admin.py

test:
	python -m pytest tests/ -v