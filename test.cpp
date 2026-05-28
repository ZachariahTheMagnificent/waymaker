#include <iostream>
#include <fstream>
#include <string>
#include <vector>
#include <numeric>


int add(int a, int b) {
  return a + b;
}


int multiply(int a, int b) {
  return a * b;
}


int divide(int a, int b) {
  return a / b;
}


auto main(int argc, char** argv) -> int {
  std::cout << "Hello world!\n";

  auto file = std::ifstream{"test.txt"};
  std::string line;
  std::getline(file, line);

  std::cout << line << '\n';

  std::vector<int> container;
  container.reserve(50'000'000);
  int num;

  do {
    std::cout << "Enter a number: ";
    std::cin >> num;
    container.push_back(num);
    const auto sum = std::accumulate(container.begin(), container.end(), 0);
    std::cout << "Current sum: " << sum << '\n';
  } while(num != 0);

  return 0;
}
