// swift-tools-version: 6.0
import PackageDescription

let package = Package(
    name: "OvertChatParakeet",
    platforms: [.macOS(.v14)],
    dependencies: [
        .package(url: "https://github.com/FluidInference/FluidAudio.git", exact: "0.9.0"),
    ],
    targets: [
        .executableTarget(
            name: "OvertChatParakeet",
            dependencies: [.product(name: "FluidAudio", package: "FluidAudio")]
        ),
    ]
)
