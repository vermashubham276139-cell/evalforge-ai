import Foundation
import FoundationModels
import NaturalLanguage

@main struct Model {
 static func main() async {
  do {
   let data = FileHandle.standardInput.readDataToEndOfFile()
   let req = try JSONSerialization.jsonObject(with: data) as! [String:Any]
   var result:[String:Any] = [:]
   if let input = req["input"] as? [String] {
    guard let encoder = NLEmbedding.sentenceEmbedding(for: .english) else {throw NSError(domain:"English embedding unavailable",code:1)}
    result["data"] = try input.enumerated().map { i,text -> [String:Any] in
      guard let vector=encoder.vector(for:String(text.prefix(1500))) else {throw NSError(domain:"Cannot encode passage",code:2)}
      return ["index":i,"embedding":vector]
    }
   } else if let messages=req["messages"] as? [[String:String]] {
    guard SystemLanguageModel.default.isAvailable else {throw NSError(domain:"Enable Apple Intelligence in System Settings",code:3)}
    let system = messages.first(where:{$0["role"]=="system"})?["content"] ?? "Answer concisely."
    let session=LanguageModelSession(instructions:system)
    let response=try await session.respond(to:messages.last?["content"] ?? "",options:GenerationOptions(sampling:.greedy,maximumResponseTokens:240))
    result["choices"]=[["message":["content":response.content]]]
   }
   FileHandle.standardOutput.write(try JSONSerialization.data(withJSONObject:result))
  } catch {
   FileHandle.standardError.write(Data(String(describing:error).utf8))
   exit(1)
  }
 }
}
