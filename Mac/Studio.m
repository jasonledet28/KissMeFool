#import <Cocoa/Cocoa.h>
#import <WebKit/WebKit.h>
#import <AVFoundation/AVFoundation.h>
#import "Team.h"
typedef NS_ENUM(NSUInteger, ReviewKind) { CastKind, RigKind, AssetKind, DevelopmentKind, ReviewKindCount };

@interface Studio : NSObject <NSApplicationDelegate,WKUIDelegate,WKScriptMessageHandler,WKNavigationDelegate,AVAudioPlayerDelegate>
@end
@implementation Studio {
 AVAudioPlayer *streetMusic; NSNumber *streetToken;
 NSWindow *window; NSSize previewSize, editorMinimum; NSRect editorFrame;
 WKWebView *lab,*parts,*game; NSDictionary *session; NSString *backPage;
 NSData *reviewData;
 NSMutableDictionary<NSString *,NSURL *> *partEdits;
 NSTask *roundTasks[ReviewKindCount];
 NSView *active; NSInteger chosen; NSString *partName,*buildStamp,*displayVersion;
 BOOL updating; NSDictionary *resume; NSArray *pendingLaunch;
}
-(NSMenuItem*)add:(NSMenu*)m title:(NSString*)title action:(SEL)a key:(NSString*)k {
 NSMenuItem *item=[m addItemWithTitle:title action:a keyEquivalent:k];
 if([self respondsToSelector:a])item.target=self;
 return item;
}
-(void)applicationDidFinishLaunching:(NSNotification*)n {
 NSMenu *bar=[NSMenu new];
 for(NSString *title in @[@"Scribble Lab",@"Edit",@"View",@"Window"]){
  NSMenu *menu=[[NSMenu alloc]initWithTitle:title];
  [bar addItemWithTitle:title action:nil keyEquivalent:@""].submenu=menu;
  if(bar.numberOfItems==1){
   [self add:menu title:@"About Scribble Lab" action:@selector(orderFrontStandardAboutPanel:) key:@""];
   [menu addItem:NSMenuItem.separatorItem];
   [self add:menu title:@"Show App in Finder" action:@selector(reveal:) key:@""];
   [self add:menu title:@"Hide Scribble Lab" action:@selector(hide:) key:@"h"];
   [self add:menu title:@"Quit Scribble Lab" action:@selector(terminate:) key:@"q"];
  } else if(bar.numberOfItems==2){
   [self add:menu title:@"Undo" action:@selector(undo:) key:@"z"];
   [self add:menu title:@"Redo" action:@selector(redo:) key:@"Z"];
   [menu addItem:NSMenuItem.separatorItem];
   [self add:menu title:@"Cut" action:@selector(cut:) key:@"x"];
   [self add:menu title:@"Copy" action:@selector(copy:) key:@"c"];
   [self add:menu title:@"Paste" action:@selector(paste:) key:@"v"];
   [self add:menu title:@"Select All" action:@selector(selectAll:) key:@"a"];
  } else if(bar.numberOfItems==3){
   [self add:menu title:@"Home" action:@selector(home:) key:@"0"];
   [self add:menu title:@"Animation Lab" action:@selector(showLab:) key:@"1"];
   [self add:menu title:@"Character Parts" action:@selector(showParts:) key:@"2"];
   [menu addItem:NSMenuItem.separatorItem];
   [self add:menu title:@"Enter Full Screen" action:@selector(toggleFullScreen:) key:@"f"].keyEquivalentModifierMask=NSEventModifierFlagControl|NSEventModifierFlagCommand;
  } else {
   NSApp.windowsMenu=menu;
   [self add:menu title:@"Minimize" action:@selector(performMiniaturize:) key:@"m"];
   [self add:menu title:@"Close" action:@selector(performClose:) key:@"w"];
  }
 }
 NSApp.mainMenu=bar;
 NSRect rect=NSScreen.mainScreen.visibleFrame;
 window=[[NSWindow alloc]initWithContentRect:NSMakeRect(0,0,MIN(rect.size.width-24,1480),MIN(rect.size.height-58,960)) styleMask:15 backing:NSBackingStoreBuffered defer:NO];
 [NSNotificationCenter.defaultCenter addObserver:self selector:@selector(layoutPreview:) name:NSWindowDidResizeNotification object:window];
 [NSNotificationCenter.defaultCenter addObserver:self selector:@selector(leftFullScreen:) name:NSWindowDidExitFullScreenNotification object:window];
 window.minSize=NSMakeSize(800,560);
 [window center];[window setFrameAutosaveName:@"AnimatorWindow"];
 buildStamp=[self buildMarker];displayVersion=[NSBundle.mainBundle objectForInfoDictionaryKey:@"CFBundleShortVersionString"];
 [NSTimer scheduledTimerWithTimeInterval:2 target:self selector:@selector(checkBuild:) userInfo:nil repeats:YES];
 lab=[self tool:@"Animation-Lab.html"];
 [self show:lab title:@"Home"];[window makeKeyAndOrderFront:nil];[NSApp activateIgnoringOtherApps:YES];
}
-(NSString*)buildMarker {
 NSURL *url=[NSBundle.mainBundle.bundleURL.URLByDeletingLastPathComponent URLByAppendingPathComponent:@".lab-build"];
 return [NSString stringWithContentsOfURL:url encoding:NSUTF8StringEncoding error:nil]?:@"";
}
-(void)cancelPendingLaunch {
 if(!pendingLaunch)return;
 pendingLaunch=nil;
 [lab evaluateJavaScript:@"window.labNotice?.('Save open work to finish updating before play.')" completionHandler:nil];
}
-(void)checkBuild:(NSTimer*)timer {
 NSString *next=[self buildMarker];
 if(!next.length||[next isEqual:buildStamp]||game||updating||!parts||parts.loading||lab.loading||window.attachedSheet||NSApp.modalWindow||NSEvent.pressedMouseButtons)return;
 if(!pendingLaunch&&NSProcessInfo.processInfo.systemUptime-NSApp.currentEvent.timestamp<2)return;
 updating=YES;
 [lab callAsyncJavaScript:@"return window.labRefreshState?.()" arguments:@{} inFrame:nil inContentWorld:WKContentWorld.pageWorld completionHandler:^(id state,NSError *err){
  if(![state isKindOfClass:NSDictionary.class]||self->game){self->updating=NO;[self cancelPendingLaunch];return;}
  [self->parts callAsyncJavaScript:@"return await window.flushPartsForUpdate?.()" arguments:@{} inFrame:nil inContentWorld:WKContentWorld.pageWorld completionHandler:^(id ok,NSError *err2){
   self->updating=NO;
   if(![ok isEqual:@YES]||self->game||self->window.attachedSheet||NSEvent.pressedMouseButtons||(!self->pendingLaunch&&NSProcessInfo.processInfo.systemUptime-NSApp.currentEvent.timestamp<1)||![next isEqual:[self buildMarker]]){[self cancelPendingLaunch];return;}
   BOOL wasParts=self->active==self->parts;
   self->resume=state;self->buildStamp=next;self->partName=nil;self->chosen=0;
   NSURL *plist=[NSBundle.mainBundle.bundleURL URLByAppendingPathComponent:@"Contents/Info.plist"];
   self->displayVersion=[NSDictionary dictionaryWithContentsOfURL:plist][@"CFBundleShortVersionString"]?:self->displayVersion;
   for(WKWebView *v in @[self->lab,self->parts]){
    [v.configuration.userContentController removeScriptMessageHandlerForName:@"studio"];
    [v removeFromSuperview];
   }
   self->lab=[self tool:@"Animation-Lab.html"];self->parts=[self tool:@"Character Parts.html"];
   self->parts.hidden=!wasParts;self->lab.hidden=wasParts;
   [self show:wasParts?self->parts:self->lab title:wasParts?@"Character Parts":state[@"page"]];
  }];
 }];
}
-(void)sendSelection {
 if(partName||chosen>0)[parts callAsyncJavaScript:@"window.selectInk?.(index,name)" arguments:@{@"index":@(chosen-1),@"name":partName?:@""} inFrame:nil inContentWorld:WKContentWorld.pageWorld completionHandler:nil];
}
-(void)reveal:(id)sender { [NSWorkspace.sharedWorkspace activateFileViewerSelectingURLs:@[NSBundle.mainBundle.bundleURL]]; }
-(NSURL*)reviewURL {
 return [NSBundle.mainBundle.bundleURL.URLByDeletingLastPathComponent URLByAppendingPathComponent:@"Object Reviews.json"];
}
#include "CastRounds.h"
-(NSURL*)sharedArtFolder {
 NSURL *workspace=NSBundle.mainBundle.bundleURL.URLByDeletingLastPathComponent;
 NSURL *src=[workspace URLByAppendingPathComponent:@"Mac/Shared-Art" isDirectory:YES];
 NSFileManager *fm=NSFileManager.defaultManager;
 NSURL *user=[fm URLsForDirectory:NSApplicationSupportDirectory inDomains:NSUserDomainMask].firstObject;
 NSURL *folder=[fm fileExistsAtPath:src.path]?src:[user URLByAppendingPathComponent:@"Scribble Animator/Shared-Art" isDirectory:YES];
 NSURL *bundle=[NSBundle.mainBundle.resourceURL URLByAppendingPathComponent:@"Shared-Art"];
 for(NSString *key in [self artKeys]){
  NSString *path=[key stringByAppendingPathExtension:@"svg"];
  NSURL *target=[folder URLByAppendingPathComponent:path];
  if([fm fileExistsAtPath:target.path])continue;
  [fm createDirectoryAtURL:target.URLByDeletingLastPathComponent withIntermediateDirectories:YES attributes:nil error:nil];
  [fm copyItemAtURL:[bundle URLByAppendingPathComponent:path] toURL:target error:nil];
 }
 return folder;
}
-(NSArray*)artKeys {
 // Query the installed resources on each refresh, including after a live update.
 NSURL *root=[NSBundle.mainBundle.resourceURL URLByAppendingPathComponent:@"Shared-Art"];
 NSMutableArray *keys=[NSMutableArray array];
 for(NSString *group in @[@"Hands",@"Shoes",@"Fences"]){
  NSURL *dir=[root URLByAppendingPathComponent:group];
  for(NSURL *file in [NSFileManager.defaultManager contentsOfDirectoryAtURL:dir includingPropertiesForKeys:nil options:NSDirectoryEnumerationSkipsHiddenFiles error:nil]){
   if([file.pathExtension isEqual:@"svg"])[keys addObject:[group stringByAppendingPathComponent:file.lastPathComponent.stringByDeletingPathExtension]];
  }
 }
 return keys;
}
-(NSDictionary*)artFiles {
 NSURL *root=[self sharedArtFolder];
 NSMutableDictionary *files=[NSMutableDictionary dictionary];
 for(NSString *key in [self artKeys]){
  NSURL *file=[[root URLByAppendingPathComponent:key] URLByAppendingPathExtension:@"svg"];
  NSString *text=[NSString stringWithContentsOfURL:file encoding:NSUTF8StringEncoding error:nil];
  if(text&&text.length<=1000000)files[key]=text;
 }
 return files;
}
-(void)artAction:(NSString*)key {
 NSURL *root=[self sharedArtFolder];
 if([key isEqual:@"folder"]){[NSWorkspace.sharedWorkspace openURL:root];return;}
 if([key isEqual:@"refresh"]){
  [lab callAsyncJavaScript:@"window.refreshSharedArt(files)" arguments:@{@"files":[self artFiles]} inFrame:nil inContentWorld:WKContentWorld.pageWorld completionHandler:nil];
  return;
 }
 if(![[self artKeys] containsObject:key])return;
 NSURL *svg=[[root URLByAppendingPathComponent:key] URLByAppendingPathExtension:@"svg"];
 NSURL *app=[NSWorkspace.sharedWorkspace URLForApplicationWithBundleIdentifier:@"com.adobe.illustrator"];
 if(!app){[NSWorkspace.sharedWorkspace activateFileViewerSelectingURLs:@[svg]];return;}
 [NSWorkspace.sharedWorkspace openURLs:@[svg] withApplicationAtURL:app configuration:NSWorkspaceOpenConfiguration.configuration completionHandler:^(NSRunningApplication *result,NSError *error){
  if(error)dispatch_async(dispatch_get_main_queue(),^{[NSApp presentError:error];});
 }];
}
// Keep editable copies outside the signed bundle. The page can request a reload
// by token, never supply a path to open or read.
-(void)partStatus:(NSString*)token message:(NSString*)message {
 [parts callAsyncJavaScript:@"window.partEditStatus?.(token,message,ready)" arguments:@{@"token":token,@"message":message,@"ready":@(partEdits[token]!=nil)} inFrame:nil inContentWorld:WKContentWorld.pageWorld completionHandler:nil];
}
-(void)partEdit:(NSDictionary*)request {
 if(request[@"pastePart"]){
  NSString *key=request[@"pastePart"];
  if(![key isKindOfClass:NSString.class]||key.length>128||self->active!=parts)return;
  NSPasteboard *board=NSPasteboard.generalPasteboard;
  NSString *svg=[board stringForType:@"public.svg-image"]?:[board stringForType:NSPasteboardTypeString];
  if(!svg||svg.length>5000000||![svg containsString:@"<svg"])svg=@"";
  [parts callAsyncJavaScript:@"window.receivePartPaste?.(key,svg)" arguments:@{@"key":key,@"svg":svg} inFrame:nil inContentWorld:WKContentWorld.pageWorld completionHandler:nil];
  return;
 }
 NSDictionary *edit=request[@"editPart"];
 if(edit&&![edit isKindOfClass:NSDictionary.class])return;
 NSString *token=edit?edit[@"token"]:(request[@"reloadPart"]?:request[@"revealPart"]);
 if(![token isKindOfClass:NSString.class]||!token.length||token.length>128)return;
 NSFileManager *fm=NSFileManager.defaultManager;
 NSURL *documents=[fm URLsForDirectory:NSDocumentDirectory inDomains:NSUserDomainMask].firstObject;
 NSURL *folder=[documents URLByAppendingPathComponent:@"Scribble Animator/Character Parts" isDirectory:YES];
 if(!folder||![folder.URLByResolvingSymlinksInPath.path isEqual:[documents.URLByResolvingSymlinksInPath URLByAppendingPathComponent:@"Scribble Animator/Character Parts"].path]){
  [self partStatus:token message:@"Check the Character Parts folder in Documents."];return;
 }
 NSURL *file=partEdits[token];
 const NSUInteger limit=5000000;
 if(!edit){
  if(!file||![file.URLByDeletingLastPathComponent.path isEqual:folder.path]){
   [self partStatus:token message:@"Reopen this part or import your saved SVG."];return;
  }
  NSDictionary *info=[fm attributesOfItemAtPath:file.path error:nil];
  if(![info.fileType isEqual:NSFileTypeRegular]||info.fileSize>limit){
   [self partStatus:token message:@"Save the original SVG in place and keep it under 5 MB."];return;
  }
  if(request[@"revealPart"]){[NSWorkspace.sharedWorkspace activateFileViewerSelectingURLs:@[file]];return;}
  NSString *svg=[NSString stringWithContentsOfURL:file encoding:NSUTF8StringEncoding error:nil];
  if(![svg containsString:@"<svg"]){
   [self partStatus:token message:@"Save or export as UTF-8 SVG, then reload."];return;
  }
  [parts callAsyncJavaScript:@"window.partEditReload?.(token,svg)" arguments:@{@"token":token,@"svg":svg} inFrame:nil inContentWorld:WKContentWorld.pageWorld completionHandler:nil];
  return;
 }
 NSString *svg=edit[@"svg"],*name=edit[@"name"];
 if(![name isKindOfClass:NSString.class]||![svg isKindOfClass:NSString.class]||![svg containsString:@"<svg"]||[svg lengthOfBytesUsingEncoding:NSUTF8StringEncoding]>limit){
  [self partStatus:token message:@"Choose an SVG part under 5 MB."];return;
 }
 NSCharacterSet *allowed=[NSCharacterSet characterSetWithCharactersInString:@"abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789 _-"];
 NSString *stem=[[name componentsSeparatedByCharactersInSet:allowed.invertedSet] componentsJoinedByString:@"-"];
 stem=[stem substringToIndex:MIN(stem.length,80)];
 NSString *filename=[NSString stringWithFormat:@"%@-%@.svg",stem,[NSUUID.UUID.UUIDString substringToIndex:8]];
 file=[folder URLByAppendingPathComponent:filename];
 if(![fm createDirectoryAtURL:folder withIntermediateDirectories:YES attributes:nil error:nil]||
    ![[svg dataUsingEncoding:NSUTF8StringEncoding] writeToURL:file options:NSDataWritingWithoutOverwriting error:nil]){
  [self partStatus:token message:@"Couldn’t save the SVG. Check write access to Documents."];return;
 }
 if(!partEdits)partEdits=[NSMutableDictionary dictionary];
 partEdits[token]=file;
 NSWorkspace *workspace=NSWorkspace.sharedWorkspace;
 BOOL sketch=[edit[@"editor"] isEqual:@"Sketch"];
 NSString *editor=sketch?@"Sketch":@"Illustrator";
 NSString *bundle=sketch?@"com.bohemiancoding.sketch3":@"com.adobe.illustrator";
 NSURL *app=[workspace URLForApplicationWithBundleIdentifier:bundle];
 if(!app){
  NSURL *installed=[NSURL fileURLWithPath:sketch?@"/Applications/Sketch.app":@"/Applications/Adobe Illustrator 2026/Adobe Illustrator.app"];
  if([[[NSBundle bundleWithURL:installed] bundleIdentifier] isEqual:bundle])app=installed;
 }
 [self partStatus:token message:[NSString stringWithFormat:@"Opening %@ in %@…",filename,editor]];
 void (^reveal)(void)=^{
  [workspace activateFileViewerSelectingURLs:@[file]];
  [self partStatus:token message:[NSString stringWithFormat:@"Couldn’t open %@. The SVG is selected in Finder.",editor]];
 };
 if(!app){reveal();return;}
 [workspace openURLs:@[file] withApplicationAtURL:app configuration:NSWorkspaceOpenConfiguration.configuration completionHandler:^(NSRunningApplication *result,NSError *error){
  dispatch_async(dispatch_get_main_queue(),^{
   if(error||!result)reveal();
   else [self partStatus:token message:[NSString stringWithFormat:sketch?@"Export the full frame as %@, then Reload SVG. For another file use Import SVG.":@"Save %@ in Illustrator, then Reload SVG.",filename]];
  });
 }];
}
-(WKWebView*)tool:(NSString*)name {
 WKWebViewConfiguration *cfg=[WKWebViewConfiguration new];
 if([name isEqual:@"Character Parts.html"])
  [cfg.userContentController addUserScript:[[WKUserScript alloc]initWithSource:@"window.partEditors=true;window.nativePartPaste=true" injectionTime:WKUserScriptInjectionTimeAtDocumentStart forMainFrameOnly:YES]];
 if([name isEqual:@"Animation-Lab.html"]||[name isEqual:@"Park.html"]){
  NSData *json=[NSJSONSerialization dataWithJSONObject:[self artFiles] options:0 error:nil];
  NSString *loader=[NSString stringWithContentsOfURL:[NSBundle.mainBundle URLForResource:@"shared-art" withExtension:@"js"] encoding:NSUTF8StringEncoding error:nil];
  NSString *script=[NSString stringWithFormat:@"%@;window.castArt.load(%@);",loader,[[NSString alloc]initWithData:json encoding:NSUTF8StringEncoding]];
  [cfg.userContentController addUserScript:[[WKUserScript alloc]initWithSource:script injectionTime:WKUserScriptInjectionTimeAtDocumentStart forMainFrameOnly:YES]];
 }
 if([name isEqual:@"Animation-Lab.html"]){
  NSData *raw=[NSData dataWithContentsOfURL:[self reviewURL]];
  NSDictionary *obj=raw?[NSJSONSerialization JSONObjectWithData:raw options:0 error:nil]:nil;
  if([obj isKindOfClass:NSDictionary.class]&&[obj[@"schema"] isEqual:@1]&&[obj[@"items"] isKindOfClass:NSDictionary.class]&&[obj[@"rules"] isKindOfClass:NSString.class]){
   reviewData=raw;
   NSData *json=[NSJSONSerialization dataWithJSONObject:obj options:0 error:nil];
   NSString *source=[@"window.scribbleReviews=" stringByAppendingString:[[NSString alloc]initWithData:json encoding:NSUTF8StringEncoding]];
   [cfg.userContentController addUserScript:[[WKUserScript alloc]initWithSource:source injectionTime:WKUserScriptInjectionTimeAtDocumentStart forMainFrameOnly:YES]];
  }
 }
 if([name isEqual:@"Park.html"]){
  [cfg.userContentController addUserScript:[[WKUserScript alloc]initWithSource:@"window.labPhotoStore=true;window.labStreetAudio=true" injectionTime:WKUserScriptInjectionTimeAtDocumentStart forMainFrameOnly:YES]];
  cfg.mediaTypesRequiringUserActionForPlayback=WKAudiovisualMediaTypeNone;
  cfg.websiteDataStore=WKWebsiteDataStore.nonPersistentDataStore;
  // The beach wall belongs to this installation, outside transient play sessions.
  NSString *wall=[NSUserDefaults.standardUserDefaults stringForKey:@"BeachMuralV1"]?:@"";
  NSData *json=[NSJSONSerialization dataWithJSONObject:@[wall,[NSUserDefaults.standardUserDefaults stringForKey:@"GraffitiV1"]?:@"",@( [NSUserDefaults.standardUserDefaults integerForKey:@"BlockChapter1"] ),[NSUserDefaults.standardUserDefaults stringForKey:@"ArtistTrack1"]?:@"",[NSUserDefaults.standardUserDefaults stringForKey:@"ArtistWalls1"]?:@"",[NSUserDefaults.standardUserDefaults stringForKey:@"ArtistBook1"]?:@"",[NSUserDefaults.standardUserDefaults stringForKey:@"Venue1"]?:@"",[NSUserDefaults.standardUserDefaults stringForKey:@"Cleaning1"]?:@""] options:0 error:nil];
  NSString *source=[NSString stringWithFormat:@"[window.savedBeachWall,window.savedGraffiti,window.savedBlock,window.savedArtist,window.savedArtistWalls,window.savedArtistBook,window.savedVenue,window.savedCleaning]=%@;",[[NSString alloc]initWithData:json encoding:NSUTF8StringEncoding]];
  [cfg.userContentController addUserScript:[[WKUserScript alloc]initWithSource:source injectionTime:WKUserScriptInjectionTimeAtDocumentStart forMainFrameOnly:YES]];
 }
 BOOL story=[name isEqual:@"Park.html"] && [session[@"mode"] isEqual:@"wire"];
 if(story)[cfg.userContentController addUserScript:[[WKUserScript alloc]initWithSource:@"window.labOpening=true" injectionTime:WKUserScriptInjectionTimeAtDocumentStart forMainFrameOnly:YES]];
 if([name isEqual:@"Park.html"] && session[@"world"]){
  NSData *data=[NSJSONSerialization dataWithJSONObject:session[@"world"] options:0 error:nil];
  NSString *source=[@"window.labEditBridge=true;window.labSaveIds=true;window.labWorld=" stringByAppendingString:[[NSString alloc]initWithData:data encoding:NSUTF8StringEncoding]];
  [cfg.userContentController addUserScript:[[WKUserScript alloc]initWithSource:source injectionTime:WKUserScriptInjectionTimeAtDocumentStart forMainFrameOnly:YES]];
 }
 [cfg.userContentController addScriptMessageHandler:self name:@"studio"];
 NSString *js=[NSString stringWithContentsOfURL:[NSBundle.mainBundle URLForResource:@"bridge" withExtension:@"js"] encoding:NSUTF8StringEncoding error:nil];
 [cfg.userContentController addUserScript:[[WKUserScript alloc]initWithSource:js injectionTime:WKUserScriptInjectionTimeAtDocumentEnd forMainFrameOnly:YES]];
 WKWebView *v=[[WKWebView alloc]initWithFrame:window.contentView.bounds configuration:cfg];
 if(story)v.underPageBackgroundColor=NSColor.blackColor;
 v.UIDelegate=self;v.navigationDelegate=self;v.autoresizingMask=NSViewWidthSizable|NSViewHeightSizable;
 [window.contentView addSubview:v];
 NSURL *base=NSBundle.mainBundle.resourceURL;
 [v loadFileURL:[base URLByAppendingPathComponent:name] allowingReadAccessToURL:base];
 return v;
}
-(void)show:(NSView*)v title:(NSString*)title {
 if(active==parts&&parts&&v!=parts)
  [parts evaluateJavaScript:@"window.flushPartsForUpdate?.();void 0" completionHandler:nil];
 active.hidden=YES;active=v;active.hidden=NO;
 window.title=[NSString stringWithFormat:@"%@   —   Scribble Lab  %@",title,displayVersion];
 [window makeFirstResponder:v];
}
// Only the untimed street playlist leaves WebKit. The title and train
// continue using their media clocks in the game.
-(void)stopStreetMusic {
 streetMusic.delegate=nil;
 [streetMusic stop];streetMusic=nil;streetToken=nil;
}
-(void)streetFinished:(BOOL)success {
 NSNumber *token=streetToken;
 [self stopStreetMusic];
 if(game&&token)[game callAsyncJavaScript:@"window.gameSound?.streetFinished(token,success)" arguments:@{@"token":token,@"success":@(success)} inFrame:nil inContentWorld:WKContentWorld.pageWorld completionHandler:nil];
}
-(void)audioPlayerDidFinishPlaying:(AVAudioPlayer*)player successfully:(BOOL)ok {
 if(player==streetMusic)[self streetFinished:ok];
}
-(void)audioPlayerDecodeErrorDidOccur:(AVAudioPlayer*)player error:(NSError*)error {
 if(player==streetMusic)[self streetFinished:NO];
}
-(void)streetCommand:(NSDictionary*)d {
 NSNumber *token=d[@"token"];
 if(![token isKindOfClass:NSNumber.class])return;
 if(![d[@"street"] isEqual:@"play"]){
  if(![streetToken isEqual:token])return;
  if([d[@"street"] isEqual:@"pause"])[streetMusic pause];
  else if([d[@"street"] isEqual:@"stop"])[self stopStreetMusic];
  return;
 }
 NSString *track=d[@"track"];
 if(![@[@"bounce2",@"bounce1",@"afternoon1"] containsObject:track]||![d[@"volume"] isKindOfClass:NSNumber.class])return;
 if(![streetToken isEqual:token]){
  [self stopStreetMusic];streetToken=token;
  NSURL *url=[NSBundle.mainBundle URLForResource:track withExtension:@"mp3" subdirectory:@"Songs"];
  if(url)streetMusic=[[AVAudioPlayer alloc]initWithContentsOfURL:url error:nil];
  streetMusic.delegate=self;
 }
 streetMusic.volume=fminf(1,fmaxf(0,[d[@"volume"] floatValue]));
 if(![streetMusic play])[self streetFinished:NO];
}
-(void)webViewWebContentProcessDidTerminate:(WKWebView*)view {
 if(view==game)[self stopStreetMusic];
}
// Device sizes describe the content, excluding the Mac title bar.
// Keep temporary preview frames out of the editor's saved window geometry.
-(void)fitPreviewWindow {
 if(window.styleMask & NSWindowStyleMaskFullScreen)return;
 if(!previewSize.width){
  if(NSIsEmptyRect(editorFrame))return;
  window.minSize=editorMinimum;
  [window setFrame:editorFrame display:YES];
  editorFrame=NSZeroRect;
  [window setFrameAutosaveName:@"AnimatorWindow"];
  return;
 }
 if(NSIsEmptyRect(editorFrame)){
  editorFrame=window.frame;
  editorMinimum=window.minSize;
  [window setFrameAutosaveName:@""];
  window.minSize=NSMakeSize(800,390);
 }
 NSRect screen=(window.screen?:NSScreen.mainScreen).visibleFrame;
 NSSize available=[window contentRectForFrameRect:screen].size;
 CGFloat scale=MIN(1,MIN(available.width/previewSize.width,available.height/previewSize.height));
 NSRect frame=[window frameRectForContentRect:NSMakeRect(0,0,ceil(previewSize.width*scale),ceil(previewSize.height*scale))];
 frame.origin.x=MAX(NSMinX(screen),MIN(NSMaxX(screen)-frame.size.width,floor(NSMidX(window.frame)-frame.size.width/2)));
 frame.origin.y=MAX(NSMinY(screen),MIN(NSMaxY(screen)-frame.size.height,floor(NSMidY(window.frame)-frame.size.height/2)));
 [window setFrame:frame display:YES];
}
-(void)leftFullScreen:(NSNotification*)notification {
 [self fitPreviewWindow];
 [self layoutPreview:nil];
}
// Keep the same page and game session. Fit small windows by zooming the
// web view and its frame together so layout still uses device coordinates.
-(void)layoutPreview:(NSNotification*)notification {
 if(!game)return;
 NSRect area=window.contentView.bounds;
 if(!previewSize.width){
  if(notification)return;
  game.pageZoom=1;
  game.frame=area;
  game.autoresizingMask=NSViewWidthSizable|NSViewHeightSizable;
  return;
 }
 game.autoresizingMask=NSViewNotSizable;
 CGFloat scale=MIN(1,MIN(area.size.width/previewSize.width,area.size.height/previewSize.height));
 CGFloat w=previewSize.width*scale,h=previewSize.height*scale;
 game.frame=NSMakeRect(floor((area.size.width-w)/2),floor((area.size.height-h)/2),w,h);
 if(game.pageZoom!=scale) game.pageZoom=scale;
}
-(void)page:(NSString*)page {
 [self stopStreetMusic];
 if(game){[game stopLoading];[game removeFromSuperview];game=nil;session=nil;previewSize=NSZeroSize;[self fitPreviewWindow];}
 [self show:lab title:page];
 [lab callAsyncJavaScript:@"window.labPage(page)" arguments:@{@"page":page} inFrame:nil inContentWorld:WKContentWorld.pageWorld completionHandler:nil];
}
-(void)home:(id)sender {[self page:@"Home"];}
-(void)showLab:(id)sender {
 if(sender&&active==parts){
  [parts evaluateJavaScript:@"window.switchCharacterMode?.()" completionHandler:nil];
  return;
 }
 [self page:@"Animation Lab"];
}
-(void)showParts:(id)sender {
 if(sender&&active==lab){
  [lab evaluateJavaScript:@"window.switchCharacterMode?.()" completionHandler:nil];
  return;
 }
 if(game)[self home:nil];if(!parts)parts=[self tool:@"Character Parts.html"];[self show:parts title:@"Character Parts"];}
-(void)userContentController:(WKUserContentController*)c didReceiveScriptMessage:(WKScriptMessage*)message {
 if(!message.frameInfo.mainFrame||![message.body isKindOfClass:NSDictionary.class])return;
 NSDictionary *d=message.body;
 if(d[@"pastePart"]||d[@"editPart"]||d[@"reloadPart"]||d[@"revealPart"]){
  NSURL *url=message.webView.URL;
  NSURL *expected=[NSBundle.mainBundle.resourceURL URLByAppendingPathComponent:@"Character Parts.html"];
  if(parts&&message.webView==parts&&url.isFileURL&&[url.URLByResolvingSymlinksInPath.path isEqual:expected.URLByResolvingSymlinksInPath.path])
   [self partEdit:d];
  return;
 }
 if(message.webView==game&&d[@"previewDevice"]){
  NSString *device=d[@"previewDevice"];
  if([device isEqual:@"iphone"])previewSize=NSMakeSize(844,390);
  else if([device isEqual:@"ipad"])previewSize=NSMakeSize(1024,768);
  else if([device isEqual:@"desktop"])previewSize=NSZeroSize;
  else return;
  [self fitPreviewWindow];
  [self layoutPreview:nil];
  return;
 }
 if(message.webView==game&&d[@"album"]){
  NSFileManager *fm=NSFileManager.defaultManager;
  NSURL *folder=[[fm URLsForDirectory:NSApplicationSupportDirectory inDomains:NSUserDomainMask].firstObject URLByAppendingPathComponent:@"Scribble Animator" isDirectory:YES];
  NSURL *url=[folder URLByAppendingPathComponent:@"Photo Album.json"];
  NSArray *prints=nil;
  BOOL ok=NO;
  if([d[@"album"] isEqual:@"read"]){
   NSData *raw=[NSData dataWithContentsOfURL:url];
   id obj=raw?[NSJSONSerialization JSONObjectWithData:raw options:0 error:nil]:nil;
   if([obj isKindOfClass:NSArray.class])prints=obj;
   else if(![fm fileExistsAtPath:url.path])prints=@[];
   ok=prints!=nil;
  }else if([d[@"album"] isEqual:@"write"]&&[d[@"prints"] isKindOfClass:NSArray.class]&&[d[@"prints"] count]<=24){
   NSData *raw=[NSJSONSerialization dataWithJSONObject:d[@"prints"] options:0 error:nil];
   ok=raw.length>0&&[fm createDirectoryAtURL:folder withIntermediateDirectories:YES attributes:nil error:nil]&&[raw writeToURL:url options:NSDataWritingAtomic error:nil];
  }
  [game callAsyncJavaScript:@"window.photoBookSaved(ok,prints)" arguments:@{@"ok":@(ok),@"prints":prints?:NSNull.null} inFrame:nil inContentWorld:WKContentWorld.pageWorld completionHandler:nil];
  return;
 }
 if(message.webView==game&&d[@"street"]){[self streetCommand:d];return;}
 if(message.webView==game&&[d[@"sharedArt"] isEqual:@"Fences/Iron"]){[self artAction:@"Fences/Iron"];return;}
 if(message.webView==lab&&[d[@"sharedArt"] isKindOfClass:NSString.class]){[self artAction:d[@"sharedArt"]];return;}
 if(d[@"teamStatus"]&&message.webView==lab){
  NSURL *workspace=NSBundle.mainBundle.bundleURL.URLByDeletingLastPathComponent;
  NSURL *manifest=[NSBundle.mainBundle.resourceURL URLByAppendingPathComponent:@"team.json"];
  dispatch_async(dispatch_get_global_queue(QOS_CLASS_UTILITY,0),^{
   NSDictionary *status=TeamStatus(workspace,TeamRecord(manifest));
   dispatch_async(dispatch_get_main_queue(),^{
    [self->lab callAsyncJavaScript:@"window.teamStatus?.(updates)" arguments:@{@"updates":status} inFrame:nil inContentWorld:WKContentWorld.pageWorld completionHandler:nil];
   });
  });
  return;
 }
 int roundRequests=(d[@"assetRound"]!=nil)+(d[@"castRound"]!=nil)+(d[@"developmentRound"]!=nil);
 if(roundRequests&&message.webView==lab){
  if(roundRequests==1)[self handleReviewRound:d];
  return;
 }
 if(d[@"reviews"]&&message.webView==lab){
  NSDictionary *review=d[@"reviews"];
  if(![review isKindOfClass:NSDictionary.class]||![review[@"schema"] isEqual:@1]||
     ![review[@"items"] isKindOfClass:NSDictionary.class]||![review[@"rules"] isKindOfClass:NSString.class]||
     ![review[@"updated"] isKindOfClass:NSString.class])return;
  NSData *next=[NSJSONSerialization dataWithJSONObject:review options:NSJSONWritingPrettyPrinted|NSJSONWritingSortedKeys error:nil];
  NSURL *url=[self reviewURL];
  NSData *disk=[NSData dataWithContentsOfURL:url];
  BOOL unchanged=disk?[disk isEqualToData:reviewData]:(!reviewData&&![NSFileManager.defaultManager fileExistsAtPath:url.path]);
  BOOL ok=unchanged&&[next writeToURL:url options:NSDataWritingAtomic error:nil];
  if(ok)reviewData=next;
  [lab callAsyncJavaScript:@"window.reviewSaved?.(time,ok)" arguments:@{@"time":review[@"updated"],@"ok":@(ok)} inFrame:nil inContentWorld:WKContentWorld.pageWorld completionHandler:nil];
  return;
 }
 if(d[@"ready"]&&message.webView==lab&&resume){
  [lab callAsyncJavaScript:@"window.resumeLab(state)" arguments:@{@"state":resume} inFrame:nil inContentWorld:WKContentWorld.pageWorld completionHandler:nil];
  resume=nil;
  if(pendingLaunch){
   [lab callAsyncJavaScript:@"window.replayLaunch(args)" arguments:@{@"args":pendingLaunch} inFrame:nil inContentWorld:WKContentWorld.pageWorld completionHandler:nil];
   pendingLaunch=nil;
  }
  return;
 }
 if(d[@"title"]&&message.webView==lab&&active==lab){window.title=[NSString stringWithFormat:@"%@   —   Scribble Lab  %@",d[@"title"],displayVersion];return;}
 if(d[@"page"]){[self page:d[@"page"]];return;}
 if(d[@"library"]&&message.webView==parts){
  [lab callAsyncJavaScript:@"window.receiveCast(lib)" arguments:@{@"lib":d[@"library"]} inFrame:nil inContentWorld:WKContentWorld.pageWorld completionHandler:nil];return;
 }
 if(d[@"play"]&&message.webView==lab&&!game){
  // A launch click normally postpones the idle reload. Never start the new
  // renderer with the previous editor's catalog and save validator.
  NSString *next=[self buildMarker];
  if(next.length&&![next isEqual:buildStamp]){
   pendingLaunch=d[@"launch"]?:@[@"scene"];
   [self checkBuild:nil];return;
  }
  session=d[@"play"];backPage=d[@"back"]?:@"World Editor";
  game=[self tool:@"Park.html"];[self show:game title:@"Game Preview"];return;
 }
 if(d[@"artistWalls"]&&message.webView==game){
  NSString *value=d[@"artistWalls"];
  BOOL ok=[value isKindOfClass:NSString.class]&&value.length<2000000;
  if(ok)[NSUserDefaults.standardUserDefaults setObject:value forKey:@"ArtistWalls1"];
  [game callAsyncJavaScript:@"window.beachStudio.saved(ok)" arguments:@{@"ok":@(ok)} inFrame:nil inContentWorld:WKContentWorld.pageWorld completionHandler:nil];
  return;
 }
 if(d[@"venue"]&&message.webView==game){
  NSString *value=d[@"venue"];
  if([value isKindOfClass:NSString.class]&&value.length<=4096)[NSUserDefaults.standardUserDefaults setObject:value forKey:@"Venue1"];
 }
 if(d[@"cleaning"]&&message.webView==game){
  NSString *value=d[@"cleaning"];
  if([value isKindOfClass:NSString.class]&&value.length<=4096)[NSUserDefaults.standardUserDefaults setObject:value forKey:@"Cleaning1"];
 }
 if(d[@"artistBook"]&&message.webView==game){
  NSString *value=d[@"artistBook"];
  if([value isKindOfClass:NSString.class]&&value.length<=1000000)[NSUserDefaults.standardUserDefaults setObject:value forKey:@"ArtistBook1"];
  return;
 }
 if(d[@"artistTrack"]&&message.webView==game){
  NSString *value=d[@"artistTrack"];
  if([value isKindOfClass:NSString.class]&&value.length<512)[NSUserDefaults.standardUserDefaults setObject:value forKey:@"ArtistTrack1"];
  return;
 }
 if(d[@"blockChapter"]&&message.webView==game){
  NSNumber *step=d[@"blockChapter"];
  if([step isKindOfClass:NSNumber.class]&&step.integerValue>=0&&step.integerValue<=132)
   [NSUserDefaults.standardUserDefaults setInteger:step.integerValue forKey:@"BlockChapter1"];
  return;
 }
 if(d[@"graffiti"]&&message.webView==game){
  NSString *album=d[@"graffiti"];
  if([album isKindOfClass:NSString.class]&&album.length<2048)[NSUserDefaults.standardUserDefaults setObject:album forKey:@"GraffitiV1"];
  return;
 }
 if(d[@"beachWall"]&&message.webView==game){
  NSString *wall=d[@"beachWall"];
  BOOL ok=[wall isKindOfClass:NSString.class]&&wall.length<64000;
  if(ok)[NSUserDefaults.standardUserDefaults setObject:wall forKey:@"BeachMuralV1"];
  [game callAsyncJavaScript:@"window.beachStudio.saved(ok)" arguments:@{@"ok":@(ok)} inFrame:nil inContentWorld:WKContentWorld.pageWorld completionHandler:nil];
  return;
 }
 if(d[@"worldEdit"]&&message.webView==game&&lab){
  WKWebView *source=game;
  [lab callAsyncJavaScript:@"return window.savePlayEdits(edit) || window.editFailure || false" arguments:@{@"edit":d[@"worldEdit"]} inFrame:nil inContentWorld:WKContentWorld.pageWorld completionHandler:^(id result,NSError *error){
   if(source!=self->game)return;
   [source callAsyncJavaScript:@"window.playEditSaved(ok,request,reason)" arguments:@{@"reason":[result isKindOfClass:NSString.class]?result:@"Editor unavailable. Retry to keep your changes.",@"ok":@(!error&&[result isEqual:@YES]),@"request":d[@"request"]?:@0} inFrame:nil inContentWorld:WKContentWorld.pageWorld completionHandler:nil];
  }];return;
 }
 if(d[@"exit"]&&message.webView==game){[self page:backPage];return;}
 if(d[@"view"]){
  NSString *name=d[@"view"];
  if([name isEqual:@"Animation-Lab.html"])[self showLab:nil];
  else if([name isEqual:@"Character Parts.html"]){
   [self showParts:nil];
   NSInteger index=[d[@"index"] integerValue];
   partName=[d[@"character"] isKindOfClass:NSString.class]?d[@"character"]:nil;
   chosen=index+1;[self sendSelection];
  }else if([@[@"Approved turnaround.png",@"Mountain contact study.png"] containsObject:name]){
   NSImageView *im=[NSImageView imageViewWithImage:[[NSImage alloc]initWithContentsOfURL:[NSBundle.mainBundle.resourceURL URLByAppendingPathComponent:name]]];
   im.imageScaling=NSImageScaleProportionallyUpOrDown;
   NSAlert *a=[NSAlert new];a.messageText=name.stringByDeletingPathExtension;
   im.frame=NSMakeRect(0,0,MIN(window.frame.size.width*.79,1050),MIN(window.frame.size.height*.65,610));a.accessoryView=im;[a runModal];
  }
 }else if(d[@"bytes"]){
  NSData *data=[[NSData alloc]initWithBase64EncodedString:d[@"bytes"] options:0];
  if(!data)return;
  NSSavePanel *p=NSSavePanel.savePanel;p.nameFieldStringValue=[d[@"name"] lastPathComponent];
  [p beginSheetModalForWindow:window completionHandler:^(NSModalResponse response){
   if(response==NSModalResponseOK){NSError *err=nil;if(![data writeToURL:p.URL options:NSDataWritingAtomic error:&err])[NSApp presentError:err];}
  }];
 }
}
-(void)webView:(WKWebView*)v didFinishNavigation:(WKNavigation*)nav {
 if(v==lab&&!parts){parts=[self tool:@"Character Parts.html"];parts.hidden=YES;}
 if(v==game&&session){
  [v callAsyncJavaScript:@"return window.runLab(project)" arguments:@{@"project":session} inFrame:nil inContentWorld:WKContentWorld.pageWorld completionHandler:^(id result,NSError *error){
   if(error&&v==self->game){[self page:self->backPage];[NSApp presentError:error];}
   if([result isKindOfClass:NSArray.class]&&v==self->game)[self->lab callAsyncJavaScript:@"window.labLots(lots)" arguments:@{@"lots":result} inFrame:nil inContentWorld:WKContentWorld.pageWorld completionHandler:nil];
  }];
 }
 if(v==parts)[self sendSelection];
}
-(void)webView:(WKWebView*)v decidePolicyForNavigationAction:(WKNavigationAction*)a decisionHandler:(void (^)(WKNavigationActionPolicy))done {
 NSURL *u=a.request.URL;
 done(u.isFileURL&&[u.URLByDeletingLastPathComponent.path isEqual:NSBundle.mainBundle.resourcePath]?WKNavigationActionPolicyAllow:WKNavigationActionPolicyCancel);
}
-(void)webView:(WKWebView*)v runOpenPanelWithParameters:(WKOpenPanelParameters*)params initiatedByFrame:(WKFrameInfo*)frame completionHandler:(void (^)(NSArray<NSURL*>*))done {
 NSOpenPanel *p=NSOpenPanel.openPanel;p.allowsMultipleSelection=params.allowsMultipleSelection;
 [p beginSheetModalForWindow:window completionHandler:^(NSModalResponse r){done(r==NSModalResponseOK?p.URLs:nil);}];
}
-(void)webView:(WKWebView*)v runJavaScriptTextInputPanelWithPrompt:(NSString*)s defaultText:(NSString*)def initiatedByFrame:(WKFrameInfo*)frame completionHandler:(void (^)(NSString*))done {
 NSAlert *a=[NSAlert new];a.messageText=s;NSTextField *field=[[NSTextField alloc]initWithFrame:NSMakeRect(0,0,320,24)];field.stringValue=def?:@"";a.accessoryView=field;a.window.initialFirstResponder=field;[a addButtonWithTitle:@"Save"];[a addButtonWithTitle:@"Cancel"];done([a runModal]==NSAlertFirstButtonReturn?field.stringValue:nil);
}
-(void)webView:(WKWebView*)v runJavaScriptConfirmPanelWithMessage:(NSString*)s initiatedByFrame:(WKFrameInfo*)frame completionHandler:(void (^)(BOOL))done {
 NSAlert *a=[NSAlert new];a.messageText=s;[a addButtonWithTitle:@"Continue"];[a addButtonWithTitle:@"Cancel"];done([a runModal]==NSAlertFirstButtonReturn);
}
-(void)webView:(WKWebView*)v runJavaScriptAlertPanelWithMessage:(NSString*)s initiatedByFrame:(WKFrameInfo*)frame completionHandler:(void (^)(void))done {
 NSAlert *a=[NSAlert new];a.messageText=s;[a runModal];done();
}
// WebKit can be torn down before pagehide's IndexedDB transaction commits.
-(NSApplicationTerminateReply)applicationShouldTerminate:(NSApplication*)app {
 if(!parts||parts.loading)return NSTerminateNow;
 [parts callAsyncJavaScript:@"return typeof flush!=='function'||await flush()" arguments:@{} inFrame:nil inContentWorld:WKContentWorld.pageWorld completionHandler:^(id ok,NSError *error){
  BOOL quit=[ok isEqual:@YES];
  if(!quit){
   [self->window makeKeyAndOrderFront:nil];
   NSAlert *alert=[NSAlert new];
   alert.messageText=@"Character Parts could not confirm the latest save.";
   alert.informativeText=@"Keep editing to save a project copy, or quit and lose any unsaved changes.";
   [alert addButtonWithTitle:@"Keep editing"];[alert addButtonWithTitle:@"Quit anyway"];
   quit=[alert runModal]==NSAlertSecondButtonReturn;
  }
  [app replyToApplicationShouldTerminate:quit];
 }];
 return NSTerminateLater;
}
-(BOOL)applicationShouldTerminateAfterLastWindowClosed:(NSApplication*)app{return YES;}
@end
int main(){@autoreleasepool{NSApplication *app=NSApplication.sharedApplication;Studio *delegate=[Studio new];app.delegate=delegate;[app setActivationPolicy:NSApplicationActivationPolicyRegular];[app run];(void)delegate;}return 0;}
