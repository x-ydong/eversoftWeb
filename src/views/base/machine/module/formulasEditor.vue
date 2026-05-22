<template>
  <el-dialog
    :title="title"
    :visible.sync="formulasEditorVisable"
    width="60%"
    :before-close="handleClose"
  >
    <div class="process-parameter">
      <el-button
        v-for="(item, index) in processParameter"
        :key="index"
        :class="{ 'visited-item': currentItem === item }"
        class="item"
        type="info"
        plain
        @click="activeItem(item)"
      >{{ item }}</el-button>
    </div>
    <codemirror
      v-model="formulas"
      :value="formulas"
      :options="options"
      class="code"
      @blur="onCmFocus"
    />
    <div slot="footer" class="dialog-footer">
      <el-button type="text" @click="cancelSubmit">
        取消
      </el-button>
      <el-button type="primary" @click="submitFormulas">
        保存
      </el-button>
    </div>
  </el-dialog>
</template>

<script>
import 'codemirror/lib/codemirror.css'
import 'codemirror/theme/night.css'
import { codemirror } from 'vue-codemirror' // 一款功能爆炸的语法高亮插件
require('codemirror/mode/javascript/javascript.js')
export default {
  name: 'FormulasEditor',
  components: { codemirror },
  props: {
    // eslint-disable-next-line vue/require-prop-types
    formulasData: {
      required: true
    },
    // 参数提示
    // eslint-disable-next-line vue/require-prop-types
    processParameter: {
      required: true,
      default: []
    }
  },
  data() {
    return {
      title: '',
      // 缓存所编辑公式的行列
      currentRow: {},
      currentColumn: {},
      formulasEditorVisable: false,
      formulas: '',
      options: {
        theme: 'night', // 配置主题时要先引入对应的css  主题参考 https://blog.csdn.net/qq_41694291/article/details/106429772
        mode: { name: 'javascript', json: true },
        lineNumbers: true
      },
      // 当前点击的item
      currentItem: '',
      // 编辑时光标点击的位置
      cursorIdx: ''
    }
  },
  methods: {
    handleClose(done) {
      this.$confirm('当前公式未保存，确定退出？')
        .then(_ => {
          done()
        })
        .catch(_ => {})
    },

    // 保存公式
    submitFormulas() {
      // this.formulas = this.formulas.replace(/\s+/g, "");
      this.$parent.setFormulas(
        this.formulas,
        this.currentRow,
        this.currentColumn
      )
      this.formulasEditorVisable = false
    },

    // 取消公式编辑
    cancelSubmit() {
      this.formulasEditorVisable = false
    },

    // 第三个参数为工艺直接传递的公式标记
    initData(row, column) {
      // 保存当前行列对象
      this.currentRow = row
      this.currentColumn = column
      this.formulasEditorVisable = true
      this.formulasData === null ||
      this.formulasData === '' ||
      this.formulasData === undefined
        ? (this.formulas = ' ')
        : (this.formulas = this.formulasData.toString())
    },

    activeItem(item) {
      this.currentItem = item
      if (this.cursorIdx === '') {
        this.formulas = this.formulas + item
      } else {
        this.formulas =
          this.formulas.slice(0, this.cursorIdx) +
          item +
          this.formulas.slice(this.cursorIdx)
      }
      this.cursorIdx = ''
    },

    onCmFocus(p) {
      if (p.getCursor().sticky) {
        this.cursorIdx = p.getCursor().ch
      }
    }
  }
}
</script>

<style lang="scss" scoped>
.process-parameter {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  padding: 5px 0;
  .haha {
    color: black;
    &:visited {
      color: red;
    }
  }
  .item {
    width: 105px;
    margin: 0 5px 5px 0;
    background-color: #f9f9fb;
    padding: 6px 5px;
    border: 1px solid #cccc;
    border-radius: 5px;
    text-align: center;
    &:hover {
      color: black;
      font-weight: 700;
    }
    &.visited-item {
      color: black;
      font-weight: 700;
    }
  }
}
</style>
