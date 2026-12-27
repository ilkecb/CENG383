# CENG383 Project: An AI-Assisted App That Teaches Prim's Algorithm

A web app that teaches minimum spanning trees and Prim's algorithm to beginners,
in six stages, with a zombie outbreak story and a graph editor.

## Team
- Irmak Kızılırmak
- İlke Ceren Bilgiç

## Install
No installation is needed for the app. For test mode, install Node.js (LTS):
https://nodejs.org

## How to run
Double-click `index.html` and open it in Google Chrome.
The graph editor opens from the link at the top of the page.

## How to test
Run this in the project folder:

    node prim.js tests/T1.txt

Use T1 to T12. T11 and T12 are our own tests. The expected output of each test
is in the `.out.txt` file with the same name.

`node tests/generate.js` creates the T9 and T10 input files again.

## AI tools used
- Claude (Sonnet 5.6): planning, shared notes, code, teaching text, tests,
  drafts for the report and README
