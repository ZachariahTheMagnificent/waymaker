# WASI: Preview 1 - Browser Implementation

> [!WARNING]
> WASI: Preview 1 has been deprecated. The latest versions of WASI has since
> moved to a completely different design that uses the
> [Component Model](https://github.com/WebAssembly/component-model). However,
> it may take at least a few years or more for browsers to add native support
> for the Component Model. This means that currently, Preview 1 is the latest
> version of WASI that can be implemented natively on browsers. For this reason,
> this project will continue to be maintained for the coming years. It is
> recommended that you migrate your application to newer versions of WASI as
> soon as your targetted browser supports it.

A base implementation of WASI: Preview 1 that can be run on browsers, designed
to be extended by JavaScript code to create your own custom WASI implementation.

## Getting Started

### Introduction

Every app needs to have a system API to talk to the larger system. Windows apps
have the Win32 API. Linux apps have the Unix API. What about
[Wasm](https://webassembly.org) apps? This is where WASI comes in.

WASI is a system API that Wasm apps can use to talk to "the system"; the system
in this context being the browser. However, WASI isn't just for talking to
browsers as Wasm over the years has seen a lot of uses in
[all sorts of places](https://github.com/WasmEdge/WasmEdge). Thus, WASI was
designed to communicate with all kinds of systems from browsers, to OSes,
game engines, etc. This means that by creating Wasm apps that use WASI, your
app can easily be ported to any platform that has a Wasm+WASI runtime!

For an API to be used on a system, there has to be an API *implementation* for
said system. Browsers currently don't provide such an implementation out of the
box but but they *do* provide you with the tools needed to implement it
yourself. This is what this project is for. More specifically, this project
provides the base implementation for the Preview 1 version of WASI, designed to
be customised in JavaScript, allowing anyone to create their own custom WASI
implementation!

### Design

#### Unix Philosophy
WASI follows Unix's design very closely. To summarise for those unfamiliar with
Unix,
[everything is a file](https://en.wikipedia.org/wiki/Everything_is_a_file)!

Trying to put an image on the screen? The screen is a file you can open and
write the image's pixels into. Trying to ask the system how many users are
currently logged in? The system provides a file that you can open once and read
multiple times get the current number. Trying to get the disk reader to eject
the current disk? You guessed it! The disk is a file you can open and write the
byte 0x4b into to get the disk to eject. Plus, you can read from another file
to get the result of the disk ejection.

To Unix, files aren't just data you store on a hard drive. Anything that you
can open, write bytes into, read bytes out of, then close is considered a file.
All sorts of things can be expressed as a Unix file like network I/O, hardware
controls, and even remote function calls into other programs!

Files can have additional *optional* properties besides the four stated above.
They can be seekable, as in the ability to go backwards to read/write to
previous bytes you've already read/written to, and the ability skip ahead
several bytes without reading/writing to them. They can have a set size
which you can query for and they can be resizable. These optional properties
plus others allow all sorts of things to be easily represented as files in Unix.

#### BYOF (Bring Your Own Files!)

This WASI implementation doesn't dictate what "files" are available to Wasm
apps nor does it provide different types of objects that can be used to
represent these files. All it does is expose events that can be intercepted by
registered hooks to customise the behaviour of the implementation. The most
notable of these events are:

- An `OnOpen` event that triggers whenever the Wasm app wants to open a file.
- An `OnRead` event that triggers whenever the Wasm app wants to read an opened
file.
- An `OnWrite` event that triggers whenever the Wasm app wants to write to an
opened file.
- An `OnClose` event that triggers whenver the Wasm app wants to close a file.

Imagine an example where you have a simple webpage that just has a table. This
table is supposed to be filled with historical weather data from the weather
database. You can provide to the Wasm app two "files" named
"/webpage/table" and "/weather-database/data".

When the Wasm app opens the "/weather-database/data" file, the `OnOpen()` hook
will make a connection to the database, and returns success if the connection
goes through. When the app tries to read the "/weather-database/data" file,
it'll trigger the `OnRead()` hook that'll fetch the database's data, and return
that as bytes to the app. The app then processes the data and writes it to
"/webpage/table", triggering the `OnWrite()` hook that'll take that data and
write it to the actual HTML table on the webpage. Finally, when the app closes
the "/weather-database/data" file, the `OnClose()` hook will close the
connection to the database.

As you can see, you can create all sorts of custom WASI implementations with
just this simple setup.

#### File Descriptors and The Three Special Files

When a file is opened, the `OnOpen()` hook is given the file's randomly
assigned file descriptor, the unique integer id that identifies the file. These
simple integer ids can help make things more efficient since you don't have to
parse the file name over and over every time a read/write happens.

In both Unix and WASI, there are
[special files](https://en.wikipedia.org/wiki/Standard_streams) that each have
fixed file descriptors. File descriptor `0` is `STDIN`, file descriptor `1` is
`STDOUT`, and `STDERR` is `2`. These files are "preopened" before the app even
runs and have specific meanings behind them.

Explaining these meanings is beyond the scope of this introduction but to
summarise, `STDOUT` is what your app writes to when you call something like
`print("Hello world!")` in Python and `STDIN` is what your app reads from when
you call something like `input("Please enter a number: ")` in Python (note that
this function first does a `print()` on the message before actually reading the
input).

Since these files are special, dedicated events are made for them and the usual
file handling hooks don't get triggered when these events trigger.

#### File Permisssions and Enforcement

When the Wasm app opens a file, it provides a set of permissions it needs to
handle the file. The `OnOpen()` hook` can decide if the app has those
permissions and provide the actual permissions the app has with that file.

The implementation will keep track of all files the app has opened and the
permissions set for those files. It will enforce those permissions whenever the
app violates them by returning the appropriate errors.

### Usage

#### Using WASI on the Wasm App Side
As stated, WASI follows Unix's design closely. Unix inspired C's design which
inspired C++'s design which inspired the design of most programming languages
out there. This means that the standard library functions that come out of the
box from C/C++ easily map to Unix's API which also makes them easy to map to
WASI's API. You don't need to `#include <wasi.h>` to use WASI in your
C/C++ Wasm app; the regular C/C++ functions like `file.open("stuff.txt")`
already map to them!

Here's an example of C/C++ code that uses WASI:

```cpp
import std;
```

If you think it just looks like regular C++ code, it's because it is!

Compilers like [Clang](https://clang.llvm.org) already provide a
[C/C++ standard library](https://github.com/WebAssembly/wasi-libc) that map to
WASI. Search up on how to install Clang with WASI support on your OS with your
favourite search engine!

Other languages should also have similar ease of integrating WASI and tools to
support such integration. If your code is already written in the Unix way, then
it's also already written in the WASI way. No changes needed!

#### Using WASI on the JavaScript Side
Now that you've seen what a C/C++ Wasm+WASI app looks like, time to see how to
run it in the browser. First, we create the hooks that'll customise the WASI
implementation.
