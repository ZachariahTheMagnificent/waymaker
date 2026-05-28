export class FlagSet {
    flags;

    constructor(flags = 0) {
        this.flags = flags;
    }
}

export class Wasi {
    instance;

    encodedEnvironmentVariables;
    encodedEnvironmentVariablesByteLength;
    encodedProgramArguments;
    encodedProgramArgumentsByteLength;

    standardInputClosed;
    standardOutputClosed;
    standardErrorClosed;

    constructor(executable, environmentVariables, programArguments) {
        let encoder = new TextEncoder();

        this.instance = WebAssembly.instantiate(executable, {
            wasi_snapshot_preview1: this
        });

        this.encodedEnvironmentVariables = environmentVariables
            .map(variable => encoder.encode(`${variable.name}=${variable.value}`));
        this.encodedEnvironmentVariablesByteLength = this.encodedEnvironmentVariables
            .reduce((sum, current) => sum + current.length + 1, 0)

        this.encodedProgramArguments = programArguments
            .map(argument => encoder.encode(argument));
        this.encodedProgramArgumentsByteLength = this.encodedProgramArguments
            .reduce((sum, current) => sum + current.length + 1, 0)
    }

    environ_sizes_get(countPtr, bufferSizePtr) {
        let view = new DataView(this.instance.exports.memory.buffer);

        view.setUint32(countPtr, this.encodedEnvironmentVariables.length, true);
        view.setUint32(bufferSizePtr, this.encodedEnvironmentVariablesByteLength, true);

        return 0;
    }

    environ_get(stringsPtr, bufferPtr) {
        const stringArray = new Uint32Array(this.instance.exports.memory.buffer, stringsPtr, this.encodedEnvironmentVariables.length);
        const buffer = new Uint8Array(this.instance.exports.memory.buffer, bufferPtr, this.encodedEnvironmentVariablesByteLength);

        let offset = 0;
        this.encodedEnvironmentVariables.forEach((string, index) => {
            buffer.set(string, offset);
            buffer[string.length] = 0;
            stringArray[index] = bufferPtr + offset;

            offset += string.length + 1;
        });

        return 0;
    }

    args_sizes_get(countPtr, bufferSizePtr) {
        let view = new DataView(this.instance.exports.memory.buffer);

        view.setUint32(countPtr, this.encodedProgramArguments.length, true);
        view.setUint32(bufferSizePtr, this.encodedProgramArgumentsByteLength, true);

        return 0;
    }

    args_get(stringsPtr, bufferPtr) {
        const stringArray = new Uint32Array(this.instance.exports.memory.buffer, stringsPtr, this.encodedProgramArguments.length);
        const buffer = new Uint8Array(this.instance.exports.memory.buffer, bufferPtr, this.encodedProgramArgumentsByteLength);

        let offset = 0;
        this.encodedEnvironmentVariables.forEach((string, index) => {
            buffer.set(string, offset);
            buffer[string.length] = 0;
            stringArray[index] = bufferPtr + offset;

            offset += string.length + 1;
        });

        return 0;
    }

    fd_close(fileHandle) {
        if (fileHandle == 0) {
            this.standardInputClosed = true;
        } else if (fileHandle == 1) {
            this.standardOutputClosed = true;
        } else {
            this.standardErrorClosed = true;
        }

        return 0;
    }

    proc_exit() {
        console.log("EXIT");
    }
}

export default Wasi;
