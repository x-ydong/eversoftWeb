<template>
  <div style="padding: 20px">
    <div class="buttons" style="margin-bottom:20px;">
      <div>
        <el-button
          @click="add"
          type="primary"
          size="mini"
          icon="el-icon-plus"
          >新建</el-button
        >
      </div>
    </div>
    <el-table
      @selection-change="handleSelectionChange"
      :data="tableDataPool"
      style="width: 100%"
    >
      <el-table-column type="selection" width="50" />
      <el-table-column type="index" label="序号"> </el-table-column>
      <el-table-column prop="name" label="客户名称"> </el-table-column>
      <el-table-column prop="gmtCreate" label="创建时间 "> </el-table-column>
      <el-table-column fixed="right" label="操作" width="200">
        <template slot-scope="scope">
          <el-button icon="el-icon-view" size="mini" type="primary" @click="detail(scope.row)">
            详情
          </el-button>
          <el-button icon="el-icon-delete" size="mini" type="danger" @click="del(scope.row.id)">
            删除
          </el-button>
         
        </template>
      </el-table-column>
    </el-table>
    <el-pagination
      style="margin-top: 15px"
      @size-change="handleSizeChange"
      @current-change="handleCurrentChange"
      :current-page="page.current"
      :page-sizes="[5, 10, 15, 20]"
      :page-size="page.size"
      layout="total, sizes, prev, pager, next, jumper"
      :total="total"
    >
    </el-pagination>
    <template v-if="dialogCluePool">
      <el-dialog :title="title" :visible.sync="dialogCluePool" width="30%">
        <el-input
          v-model="chancePool.name"
          placeholder="商机池名称"
        ></el-input>
        <span slot="footer" class="dialog-footer">
          <el-button type="primary" @click="addPool">确 定</el-button>
        </span>
      </el-dialog>
    </template>
    <template v-if="dialogName">
      <el-dialog title="选择分配人" :visible.sync="dialogName" width="30%">
        <el-select size="mini" v-model="obj.userId" placeholder="请选择">
          <el-option
            v-for="item in options"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          >
          </el-option>
        </el-select>
        <span slot="footer" class="dialog-footer">
          <el-button type="primary" @click="distribute"
            >确 定</el-button
          >
        </span>
      </el-dialog>
    </template>
  </div>
</template>
<script>
import {
  chancePoolget,
  poolsave,
  getuser,
  pooldel,
  poolgetid
} from "@/api/crm/chance";
export default {
  data() {
    return {
      title:"新增",
      obj: {
        clueId: '',
        userId: "",
      },
      name: "",
      options: [],
      chancePool: {
        id: "",
        name: "",
      },
      dialogCluePool: false,
      page: {
        size: 10,
        current: 1,
      },
      total: "",
      tableDataPool: [],
      dialogName: false,
    };
  },
  methods: {
    add(){
        this.obj.clueId  =  ''
        this.obj.userId  =  ''
        this.dialogCluePool = true
    },
    handleSelectionChange() {},
    filters(data) {
      let datas = data;
      datas.forEach((element) => {
        switch (element.state) {
          case "FINISHED":
            element.state = "完成";
            break;
          case "SAVED":
            element.state = "保存";
            break;
          case "OVER":
            element.state = "终止";
            break;
        }
      });
      this.tableDataPool = datas;
    },
    async addPool() {
      this.title = "新增"

      if(this.chancePool.name == ""){
          this.$message.error("未输入");
          return
      }
      let res = await poolsave(this.chancePool);
      if (res.success) {
        if (this.chancePool.id != "") {
          this.$message.success("更新成功");
          this.init();
          this.dialogCluePool = false;
        } else {
          this.$message.success("添加成功");
          this.init();
          this.dialogCluePool = false;
        }
      }
    },
    async init() {
      let resdata = await chancePoolget(this.page);
      let userget = await getuser();
      this.options = userget.data.content;
      if (resdata.success) {
        this.filters(resdata.data.content);
        this.total = resdata.data.totalElements;
      }
    },
    async detail(row) {
      let res = await poolgetid(row.id);
      this.chancePool.id = res.data.content.id;
      this.chancePool.name = res.data.content.name;
      this.title = "详情"
      this.dialogCluePool = true;
    },
    async del(id) {
      let res = await pooldel(id);
      if (res.success) {
        this.$message.success("删除成功");
        this.init();
      }
    },
    async distribute(){
        if(this.obj.userId ==''){
             this.$message.error("未选择分配人")
             return
        }
        let res  = await allot(this.obj)
        if(res.success){
            this.$message.success("分配成功")
        }
    },
    dialogshow(id){
            this.obj.clueId =  id
            this.dialogName = true
    },
    async allot(id){
        this.obj.clueId =  id 
        this.obj.userId = sessionStorage.getItem('factoryId')
       let res = await allot(this.obj)
       if(res.success){
         this.$message.success('领取成功')
       }
    }
    
  },
  created() {
    this.init();
  },
};
</script>
<style lang="scss" scoped>
</style>