import AppKit
let root = CommandLine.arguments[1]
let count = Int(CommandLine.arguments[2])!
var bounds = [[Int]]()
for i in 0..<count {
 autoreleasepool {
  let path = root + "/\(i)"
  let rep = NSBitmapImageRep(bitmapDataPlanes:nil,pixelsWide:960,pixelsHigh:960,bitsPerSample:8,samplesPerPixel:4,hasAlpha:true,isPlanar:false,colorSpaceName:.deviceRGB,bytesPerRow:3840,bitsPerPixel:32)!
  NSGraphicsContext.current = NSGraphicsContext(bitmapImageRep:rep)
  NSImage(contentsOfFile:path+".svg")!.draw(in:NSRect(x:0,y:0,width:960,height:960))
  NSGraphicsContext.current = nil
  var left=960,top=960,right=0,bottom=0
  let pixels = rep.bitmapData!
  for y in 0..<960 {
   for x in 0..<960 where pixels[(960*y+x)*4+3] != 0 {
    left=min(left,x);right=max(right,x);top=min(top,y);bottom=max(bottom,y)
   }
  }
  precondition(right>=left && bottom>=top,"Empty part \(i)")
  let width=right-left+1,height=bottom-top+1
  bounds.append([left,top,width,height])
  // Measure the speech outline first so the empty rest frame shares its pivot.
  if try! String(contentsOfFile:path+".svg",encoding:.utf8).contains("<!--blank-rest-->") {
   memset(pixels,0,rep.bytesPerRow*rep.pixelsHigh)
  }
  let crop = rep.cgImage!.cropping(to:CGRect(x:left,y:top,width:width,height:height))!
  try! NSBitmapImageRep(cgImage:crop).representation(using:.png,properties:[:])!.write(to:URL(fileURLWithPath:path+".png"))
 }
}
print(String(data:try! JSONSerialization.data(withJSONObject:bounds),encoding:.utf8)!)
