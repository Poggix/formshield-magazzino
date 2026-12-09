#!/bin/sh
# aggiorna il numero di versione prima di ogni pubblicazione
sed -i "s/name=\"fs-version\" content=\"[0-9]*\"/name=\"fs-version\" content=\"$(date +%Y%m%d%H%M%S)\"/" index.html
