// Read-only, local status. The signed bundle determines the roster and every
// file that may be fingerprinted. No script-supplied paths or document bodies.
#import <CommonCrypto/CommonDigest.h>

static NSDictionary *TeamRecord(NSURL *url) {
 NSNumber *size=nil,*regular=nil,*link=nil;
 if(![url getResourceValue:&size forKey:NSURLFileSizeKey error:nil]||size.unsignedLongValue>262144||
    ![url getResourceValue:&regular forKey:NSURLIsRegularFileKey error:nil]||!regular.boolValue||
    ![url getResourceValue:&link forKey:NSURLIsSymbolicLinkKey error:nil]||link.boolValue)return nil;
 NSData *raw=[NSData dataWithContentsOfURL:url];
 id obj=raw?[NSJSONSerialization JSONObjectWithData:raw options:0 error:nil]:nil;
 return [obj isKindOfClass:NSDictionary.class]?obj:nil;
}

static NSString *TeamDigest(NSURL *url) {
 NSData *raw=[NSData dataWithContentsOfURL:url options:NSDataReadingMappedIfSafe error:nil];
 if(!raw||raw.length>UINT32_MAX)return @"";
 unsigned char bytes[CC_SHA256_DIGEST_LENGTH];
 CC_SHA256(raw.bytes,(CC_LONG)raw.length,bytes);
 NSMutableString *hex=[NSMutableString string];
 for(int i=0;i<CC_SHA256_DIGEST_LENGTH;i++)[hex appendFormat:@"%02x",bytes[i]];
 return hex;
}

static NSDictionary *TeamStatus(NSURL *workspace,NSDictionary *profiles) {
 NSURL *directory=[workspace URLByAppendingPathComponent:@"Laces/Mac/Agents"];
 if(![NSFileManager.defaultManager fileExistsAtPath:directory.path]||!profiles.count)return @{};
 NSMutableDictionary *result=[NSMutableDictionary dictionary], *digests=[NSMutableDictionary dictionary];
 NSString *prefix=[workspace.URLByResolvingSymlinksInPath.path stringByAppendingString:@"/"];
 if(![directory.URLByResolvingSymlinksInPath.path hasPrefix:prefix])return @{};
 for(NSString *name in profiles){
  NSDictionary *base=profiles[name];
  NSDictionary *saved=TeamRecord([directory URLByAppendingPathComponent:[name stringByAppendingString:@".json"]]);
  NSMutableDictionary *entry=[NSMutableDictionary dictionary];
  BOOL valid=saved!=nil;
  for(NSString *key in @[@"date",@"finding",@"next",@"build"]){
   id value=saved[key];
   if(![value isKindOfClass:NSString.class]||[value length]>512){valid=NO;break;}
  }
  for(NSString *key in @[@"read",@"watch"]){
   if(![saved[key] isKindOfClass:NSDictionary.class]||
      ![[NSSet setWithArray:[saved[key] allKeys]] isEqual:[NSSet setWithArray:[base[key] allKeys]]])valid=NO;
  }
  if(valid&&[saved[@"date"] compare:base[@"date"]]!=NSOrderedAscending){
   for(NSString *key in @[@"date",@"finding",@"next",@"build"])entry[key]=saved[key];
   id decision=saved[@"decision"];
   entry[@"decision"]=[decision isKindOfClass:NSString.class]&&[decision length]<=320?decision:@"";
   base=saved;
  }else if(!valid)entry[@"pending"]=@YES;
  NSMutableArray *changed=[NSMutableArray array], *missing=[NSMutableArray array];
  for(NSString *kind in @[@"read",@"watch"]){
   for(NSString *path in base[kind]){
    if(!digests[path]){
     NSURL *url=[workspace URLByAppendingPathComponent:path].URLByResolvingSymlinksInPath;
     digests[path]=[url.path hasPrefix:prefix]?TeamDigest(url):@"";
    }
    if(![digests[path] length])[missing addObject:path];
    else if(![digests[path] isEqual:base[kind][path]])[changed addObject:path];
   }
  }
  entry[@"changed"]=[changed sortedArrayUsingSelector:@selector(compare:)];
  entry[@"missing"]=[missing sortedArrayUsingSelector:@selector(compare:)];
  result[name]=entry;
 }
 return result;
}
